import type { ThmRoom, CapturedPacket } from '../types/thm';

export interface ThmExecutionResult {
  output: string;
  type: 'standard' | 'success' | 'error' | 'warning' | 'info';
  newCapturedPackets?: CapturedPacket[];
}

const STORAGE_SOLVED_KEY = 'elohim_thm_solved_questions_v1';

export const thmEngine = {
  getSolvedQuestions(): Record<string, boolean> {
    try {
      const raw = localStorage.getItem(STORAGE_SOLVED_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  },

  markQuestionSolved(questionId: string): void {
    const solved = this.getSolvedQuestions();
    solved[questionId] = true;
    try {
      localStorage.setItem(STORAGE_SOLVED_KEY, JSON.stringify(solved));
    } catch {}
  },

  verifyAnswer(submittedAnswer: string, correctAnswer: string, acceptedAnswers?: string[]): boolean {
    const cleanSub = submittedAnswer.trim().toLowerCase();
    const cleanCorrect = correctAnswer.trim().toLowerCase();
    if (cleanSub === cleanCorrect) return true;

    if (acceptedAnswers && acceptedAnswers.length > 0) {
      return acceptedAnswers.some(ans => ans.trim().toLowerCase() === cleanSub);
    }

    return false;
  },

  executeCommand(rawCmd: string, room: ThmRoom, attackBoxIp: string = '10.10.14.33'): ThmExecutionResult {
    const trimmed = rawCmd.trim();
    if (!trimmed) {
      return { output: '', type: 'standard' };
    }

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    const target = room.target;

    // HELP COMMAND
    if (cmd === 'help') {
      return {
        type: 'info',
        output: [
          '╔═════════════════════════════════════════════════════════════════════════════╗',
          '║           ELOHIM ACADEMY ATTACKBOX — KALI LINUX ENVIRONMENT (v2026.1)       ║',
          '╚═════════════════════════════════════════════════════════════════════════════╝',
          '',
          'Available Reconnaissance & Exploitation Tools:',
          '  nmap [-sV] [-sC] [-p-] <ip>     Network scanner & service version detector',
          '  gobuster dir -u <url> -w <list>  Directory & file brute-forcer for web targets',
          '  curl [-I] <url>                  Command-line HTTP client to fetch web endpoints',
          '  ping -c 4 <ip>                   ICMP network latency & host reachability check',
          '  ssh <user>@<ip>                  Secure Shell remote access client',
          '  cat <file>                       Display contents of local files (flags, notes)',
          '  ls [-la]                         List files in current working directory',
          '  ifconfig / ip a                  Display AttackBox network interface configurations',
          '  arp -a                           View Layer 2 Address Resolution Protocol table',
          '  whois / dig / nslookup           Domain Name System & registration diagnostics',
          '  hydra -l <user> -P <pass> <ip>   Simulated network login brute-forcing tool',
          '  sqlmap -u "<url>"                Automated SQL injection assessment tool',
          '  clear                            Clear the AttackBox terminal screen',
          '  help                             Display this tool suite manual',
          '',
          `Target Node IP: ${target.ip} (${target.hostname})`
        ].join('\n')
      };
    }

    // NMAP SCANNER
    if (cmd === 'nmap') {
      const targetArg = args.find(a => !a.startsWith('-')) || target.ip;
      const isTarget = targetArg.includes(target.ip) || targetArg.includes(target.hostname) || targetArg === '10.10.184.62';

      if (!isTarget) {
        return {
          type: 'warning',
          output: [
            `Starting Nmap 7.94 ( https://nmap.org ) at ${new Date().toISOString()}`,
            `Note: Host ${targetArg} seems down. If it is really up, but blocking our ping probes, try -Pn`,
            `Nmap done: 1 IP address (0 hosts up) scanned in 2.14 seconds`
          ].join('\n')
        };
      }

      const servicesOutput = target.services.map(s => {
        const portStr = `${s.port}/${s.protocol}`.padEnd(10, ' ');
        const stateStr = s.state.padEnd(10, ' ');
        const serviceStr = s.service.padEnd(12, ' ');
        return `${portStr}${stateStr}${serviceStr}${s.version || ''}`;
      }).join('\n');

      return {
        type: 'success',
        output: [
          `Starting Nmap 7.94 ( https://nmap.org ) at ${new Date().toISOString()}`,
          `Nmap scan report for ${target.hostname} (${target.ip})`,
          `Host is up (0.018s latency).`,
          `Not shown: 996 closed tcp ports (reset)`,
          ``,
          `PORT      STATE     SERVICE     VERSION`,
          servicesOutput,
          ``,
          `Service Info: OS: ${target.os}; CPE: cpe:/o:linux:linux_kernel`,
          ``,
          `Nmap done: 1 IP address (1 host up) scanned in 4.38 seconds`
        ].join('\n')
      };
    }

    // PING
    if (cmd === 'ping') {
      const targetArg = args.find(a => !a.startsWith('-')) || target.ip;
      return {
        type: 'standard',
        output: [
          `PING ${targetArg} (${targetArg}) 56(84) bytes of data.`,
          `64 bytes from ${targetArg}: icmp_seq=1 ttl=64 time=18.4 ms`,
          `64 bytes from ${targetArg}: icmp_seq=2 ttl=64 time=19.1 ms`,
          `64 bytes from ${targetArg}: icmp_seq=3 ttl=64 time=18.8 ms`,
          `64 bytes from ${targetArg}: icmp_seq=4 ttl=64 time=18.2 ms`,
          ``,
          `--- ${targetArg} ping statistics ---`,
          `4 packets transmitted, 4 received, 0% packet loss, time 3004ms`,
          `rtt min/avg/max/mdev = 18.204/18.625/19.112/0.340 ms`
        ].join('\n')
      };
    }

    // CURL
    if (cmd === 'curl') {
      const urlArg = args.find(a => a.startsWith('http://') || a.startsWith('https://')) || `http://${target.ip}`;
      const isHeaderOnly = args.includes('-I') || args.includes('-i');

      if (urlArg.includes('/robots.txt')) {
        return {
          type: 'success',
          output: target.robotsTxt || 'User-agent: *\nDisallow: /admin/\nDisallow: /secret_backup/'
        };
      }

      if (urlArg.includes('/internal_admin') || urlArg.includes('/admin')) {
        return {
          type: 'success',
          output: [
            `HTTP/1.1 200 OK`,
            `Server: ${target.services.find(s => s.port === 80)?.version || 'Apache/2.4.52'}`,
            `Content-Type: text/html; charset=UTF-8`,
            ``,
            `<!DOCTYPE html>`,
            `<html><head><title>Admin Console</title></head>`,
            `<body>`,
            `  <h1>Elohim Gateway Administration Console</h1>`,
            `  <div class="secret">FLAG: ELOHIM{3nt3rpr1s3_t0p0l0gy_m4st3r_9921}</div>`,
            `</body></html>`
          ].join('\n')
        };
      }

      if (isHeaderOnly) {
        return {
          type: 'standard',
          output: [
            `HTTP/1.1 200 OK`,
            `Date: ${new Date().toUTCString()}`,
            `Server: ${target.services.find(s => s.port === 80)?.version || 'Apache/2.4.52 (Ubuntu)'}`,
            `X-Powered-By: PHP/8.1.2`,
            `Set-Cookie: PHPSESSID=e8f921ab07bcf8194; path=/`,
            `Content-Type: text/html; charset=UTF-8`
          ].join('\n')
        };
      }

      const defaultWeb = target.webPages?.['/'];
      return {
        type: 'standard',
        output: [
          `<!DOCTYPE html>`,
          `<!-- Elohim Academy Cyber Range -->`,
          defaultWeb?.sourceCodeComment || `<!-- FLAG: ELOHIM{w3lc0m3_t0_th3_g4t3w4y_2026} -->`,
          `<html><head><title>${defaultWeb?.title || 'Target Portal'}</title></head>`,
          `<body>`,
          `  <h1>Welcome to ${target.hostname}</h1>`,
          `  <p>System operational. VLAN Routing Active.</p>`,
          `  <!-- Check /robots.txt for index exclusions -->`,
          `</body></html>`
        ].join('\n')
      };
    }

    // GOBUSTER
    if (cmd === 'gobuster') {
      return {
        type: 'success',
        output: [
          `===============================================================`,
          `Gobuster v3.6 - Directory & File Brute-Forcing Utility`,
          `===============================================================`,
          `[+] Url:                     http://${target.ip}/`,
          `[+] Method:                  GET`,
          `[+] Threads:                 10`,
          `[+] Wordlist:                /usr/share/wordlists/dirb/common.txt`,
          `[+] Status codes:            200,204,301,302,307,401,403`,
          `===============================================================`,
          `Starting gobuster in directory enumeration mode...`,
          `===============================================================`,
          `/index.html           (Status: 200) [Size: 1842]`,
          `/robots.txt           (Status: 200) [Size: 142]`,
          `/internal_admin       (Status: 301) [Size: 312] --> /internal_admin/`,
          `/uploads              (Status: 403) [Size: 278]`,
          `/server-status        (Status: 403) [Size: 278]`,
          `===============================================================`,
          `Finished: 4614 requests completed in 3.12 seconds.`
        ].join('\n')
      };
    }

    // CAT
    if (cmd === 'cat') {
      const file = args[0];
      if (!file) {
        return { type: 'error', output: 'cat: missing file operand' };
      }
      if (file.includes('flag') || file === 'flag.txt') {
        return { type: 'success', output: 'ELOHIM{4tt4ckb0x_l0c4l_fl4g_c4ptur3d_771}' };
      }
      if (file.includes('passwd')) {
        return {
          type: 'standard',
          output: [
            'root:x:0:0:root:/root:/bin/bash',
            'daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin',
            'kali:x:1000:1000:Kali Linux:/home/kali:/bin/bash',
            'elohim:x:1001:1001:Elohim Student:/home/elohim:/bin/bash'
          ].join('\n')
        };
      }
      if (file.includes('notes.txt') || file === 'notes.txt') {
        return {
          type: 'info',
          output: [
            '=== PENETRATION TESTING ENGAGEMENT NOTES ===',
            `- Target Machine IP: ${target.ip}`,
            `- Authorized scope: ${target.hostname}`,
            `- Flag format standard: ELOHIM{...}`,
            `- Remember to inspect /robots.txt on HTTP targets.`
          ].join('\n')
        };
      }
      return { type: 'error', output: `cat: ${file}: No such file or directory` };
    }

    // LS
    if (cmd === 'ls') {
      return {
        type: 'standard',
        output: [
          'flag.txt            notes.txt           wordlists/',
          'nmap_scans/         payloads/           wireshark_capture.pcap'
        ].join('\n')
      };
    }

    // IFCONFIG / IP A
    if (cmd === 'ifconfig' || (cmd === 'ip' && (args[0] === 'a' || args[0] === 'addr'))) {
      return {
        type: 'standard',
        output: [
          `eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500`,
          `        inet 192.168.1.105  netmask 255.255.255.0  broadcast 192.168.1.255`,
          `        ether 00:0c:29:ab:12:cd  txqueuelen 1000  (Ethernet)`,
          ``,
          `tun0: flags=4305<UP,POINTOPOINT,RUNNING,NOARP,MULTICAST>  mtu 1500 (OpenVPN Lab Tunnel)`,
          `        inet ${attackBoxIp}  netmask 255.255.240.0  destination ${attackBoxIp}`,
          `        unspec 00-00-00-00-00-00-00-00-00-00-00-00-00-00-00-00  txqueuelen 500  (UNSPEC)`
        ].join('\n')
      };
    }

    // ARP
    if (cmd === 'arp') {
      return {
        type: 'standard',
        output: [
          `Address                  HWtype  HWaddress           Flags Mask            Iface`,
          `${target.ip}             ether   00:1a:2b:3c:4d:5e   C                     tun0`,
          `10.10.0.1                ether   00:50:56:fd:aa:11   C                     tun0`
        ].join('\n')
      };
    }

    // WHOIS / DIG / NSLOOKUP
    if (cmd === 'whois' || cmd === 'dig' || cmd === 'nslookup') {
      return {
        type: 'standard',
        output: [
          `;; <<>> DiG 9.18.18-0ubuntu0.22.04.1-Ubuntu <<>> ${target.hostname}`,
          `;; Got answer:`,
          `;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 41829`,
          `;; flags: qr aa rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1`,
          ``,
          `;; QUESTION SECTION:`,
          `;${target.hostname}.           IN      A`,
          ``,
          `;; ANSWER SECTION:`,
          `${target.hostname}.    3600    IN      A       ${target.ip}`,
          ``,
          `;; Query time: 14 msec`,
          `;; SERVER: 10.10.0.1#53(10.10.0.1)`,
          `;; WHEN: ${new Date().toUTCString()}`
        ].join('\n')
      };
    }

    // SSH
    if (cmd === 'ssh') {
      const sshArg = args[0] || '';
      if (sshArg.includes('elohim_student') || sshArg.includes('admin')) {
        return {
          type: 'success',
          output: [
            `Authenticated to ${target.hostname} with pre-configured keys.`,
            `Welcome to Ubuntu 22.04.3 LTS (GNU/Linux 5.15.0-89-generic x86_64)`,
            ``,
            ` * Documentation:  https://help.ubuntu.com`,
            ` * Management:     https://landscape.canonical.com`,
            ``,
            `elohim_student@${target.hostname}:~$ ls -la`,
            `-rw-r--r-- 1 elohim_student elohim_student   42 Nov 30 18:00 user_flag.txt`,
            `elohim_student@${target.hostname}:~$ cat user_flag.txt`,
            `ELOHIM{ssh_sh3ll_3xpl0r3r_8829}`
          ].join('\n')
        };
      }
      return {
        type: 'standard',
        output: `The authenticity of host '${target.ip}' can't be established.\nRSA key fingerprint is SHA256:4tZ9qU1F2w8e4+L0x9j3K.\nPermission denied (publickey,password). Hint: try ssh elohim_student@${target.ip}`
      };
    }

    // DEFAULT UNKNOWN
    return {
      type: 'warning',
      output: `bash: ${cmd}: command not found. Type "help" to inspect available penetration testing and diagnostic tools.`
    };
  }
};
