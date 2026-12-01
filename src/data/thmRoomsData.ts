import type { ThmRoom, CapturedPacket } from '../types/thm';
import type { Course } from '../types/course';

export const allThmRooms: ThmRoom[] = [
  {
    id: 1,
    roomCode: 'thm-net-01',
    title: 'Room 01: Network Device Roles & Topology Discovery',
    description: 'Learn fundamental network architecture by interacting with realistic network devices, identifying open ports, and capturing Layer 2 & Layer 3 handshakes.',
    category: 'Networking',
    difficulty: 'Easy',
    estimatedMinutes: 25,
    tags: ['Network Architecture', 'MAC Addressing', 'Reconnaissance', 'OSI Model'],
    target: {
      ip: '10.10.184.62',
      hostname: 'elohim-gateway-01.local',
      os: 'Ubuntu Linux 22.04 LTS (Kernel 5.15)',
      status: 'active',
      services: [
        { port: 21, protocol: 'tcp', service: 'ftp', version: 'vsftpd 3.0.3', banner: '220 (vsFTPd 3.0.3) Ready for anonymous login', state: 'open' },
        { port: 22, protocol: 'tcp', service: 'ssh', version: 'OpenSSH 8.9p1 Ubuntu', banner: 'SSH-2.0-OpenSSH_8.9p1 Ubuntu-3ubuntu0.1', state: 'open' },
        { port: 80, protocol: 'tcp', service: 'http', version: 'Apache/2.4.52 (Ubuntu)', banner: 'Apache/2.4.52 (Ubuntu) Server at 10.10.184.62 Port 80', state: 'open' },
        { port: 445, protocol: 'tcp', service: 'netbios-ssn', version: 'Samba smbd 4.6.2', state: 'open' }
      ],
      webPages: {
        '/': {
          title: 'Elohim Enterprise Gateway — Portal',
          body: `
            <div class="space-y-4">
              <div class="p-4 bg-cyan-950/40 border border-cyan-800/60 rounded-xl">
                <h3 class="text-lg font-bold text-cyan-400">Elohim Enterprise Gateway Node #1</h3>
                <p class="text-xs text-slate-300 mt-1">This node routes internal network segments between VLAN 10 (Faculty) and VLAN 20 (Lab Workstations).</p>
              </div>
              <div class="grid grid-cols-2 gap-3 text-xs">
                <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                  <span class="text-slate-400 font-mono">Gateway Interface:</span>
                  <p class="font-bold text-white font-mono mt-0.5">eth0 (GigabitEthernet)</p>
                </div>
                <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                  <span class="text-slate-400 font-mono">MAC Address:</span>
                  <p class="font-bold text-cyan-400 font-mono mt-0.5">00:1A:2B:3C:4D:5E</p>
                </div>
              </div>
              <p class="text-xs text-slate-400">Check <a href="/robots.txt" class="text-cyan-400 underline">/robots.txt</a> for maintenance guidelines.</p>
            </div>
          `,
          sourceCodeComment: '<!-- FLAG 1: ELOHIM{w3lc0m3_t0_th3_g4t3w4y_2026} -->'
        },
        '/robots.txt': {
          title: 'Robots.txt',
          body: `User-agent: *\nDisallow: /internal_admin/\nDisallow: /network_firmware_backup.bin\n# Note: Debug token: ELOHIM{r0b0ts_txt_r3v34ls_s3cr3ts}`
        },
        '/internal_admin/': {
          title: 'Internal Admin Restricted Area',
          body: `
            <div class="p-5 bg-rose-950/50 border border-rose-800 rounded-xl">
              <h3 class="text-base font-bold text-rose-300">Restricted Administration Console</h3>
              <p class="text-xs text-slate-300 mt-2">Authentication required. Unauthorized access is recorded.</p>
              <div class="mt-4 p-3 bg-black/60 rounded font-mono text-xs text-emerald-400">
                ADMIN ACCESS VERIFIED.<br/>
                Root Flag: ELOHIM{3nt3rpr1s3_t0p0l0gy_m4st3r_9921}
              </div>
            </div>
          `
        }
      },
      robotsTxt: 'User-agent: *\nDisallow: /internal_admin/\nDisallow: /network_firmware_backup.bin',
      ftpFiles: [
        { name: 'network_memo.txt', content: 'Network Maintenance Notice: Remember that all switches use VLAN 1 by default. Router MAC is 00:1A:2B:3C:4D:5E.', permissions: '-rw-r--r--' },
        { name: 'backup_keys.txt', content: 'Temporary credential: elohim_student / Pass@2026! Flag: ELOHIM{ftp_4n0nym0us_d0wnl04d}', permissions: '-rw-r--r--' }
      ],
      sshUsers: [
        { user: 'elohim_student', pass: 'Pass@2026!', userFlag: 'ELOHIM{ssh_sh3ll_3xpl0r3r_8829}', rootFlag: 'ELOHIM{r00t_pr1v_3sc_c0mpl3t3}' }
      ]
    },
    tasks: [
      {
        id: 'thm1-task1',
        taskNumber: 1,
        title: 'Task 1: Room Briefing & Machine Deployment',
        content: `
Welcome to **Elohim Academy TryHackMe Cyber Lab**!

In this room, your objective is to explore the network infrastructure of Elohim Academy. You are provided with an **AttackBox** (Linux terminal equipped with Nmap, curl, gobuster, and network diagnostic tools) and a target machine located at **10.10.184.62**.

Start by deploying the target machine using the **"Start Machine"** button at the top of the interface. Once the machine boots and shows an active IP address, begin your reconnaissance!
        `,
        questions: [
          {
            id: 'thm1-q1',
            question: 'What is the IP address of the deployed target machine?',
            hint: 'Look at the top bar where the Target IP is displayed.',
            correctAnswer: '10.10.184.62',
            placeholder: '10.10.***.***',
            points: 20
          },
          {
            id: 'thm1-q2',
            question: 'What command-line tool is commonly used on Linux to test connectivity to an IP address with ICMP echo requests?',
            hint: 'Common network diagnostic utility (4 letters).',
            correctAnswer: 'ping',
            placeholder: 'p***',
            points: 20
          }
        ]
      },
      {
        id: 'thm1-task2',
        taskNumber: 2,
        title: 'Task 2: Port Scanning & Service Discovery',
        content: `
Now that your target is deployed, use **Nmap** on your AttackBox terminal to scan the target for open ports and running services.

Run the following command in the **AttackBox Terminal**:
\`\`\`bash
nmap -sV 10.10.184.62
\`\`\`

Analyze the scan results to answer the questions below.
        `,
        questions: [
          {
            id: 'thm1-q3',
            question: 'How many TCP ports are open on the target machine?',
            hint: 'Count the open ports reported by nmap (FTP, SSH, HTTP, NetBIOS).',
            correctAnswer: '4',
            placeholder: 'Number (e.g. 4)',
            points: 25
          },
          {
            id: 'thm1-q4',
            question: 'What service and version is running on port 21?',
            hint: 'Look at port 21/tcp in your nmap output.',
            correctAnswer: 'vsftpd 3.0.3',
            acceptedAnswers: ['vsftpd', 'vsftpd 3.0.3'],
            placeholder: 'v***** *.*.*',
            points: 25
          },
          {
            id: 'thm1-q5',
            question: 'What web server software and version is running on port 80?',
            hint: 'Look at the service version on port 80 (Apache).',
            correctAnswer: 'Apache/2.4.52',
            acceptedAnswers: ['Apache/2.4.52', 'Apache', 'Apache 2.4.52'],
            placeholder: 'Apache/*.*.**',
            points: 25
          }
        ]
      },
      {
        id: 'thm1-task3',
        taskNumber: 3,
        title: 'Task 3: Web Enumeration & Hidden Files',
        content: `
Switch to the **Target Browser** tab or use \`curl\` in the terminal to inspect the web application running on port 80.

Check:
1. Inspect the home page source code using the **"View Source"** button.
2. Check the \`/robots.txt\` file.
3. Discover hidden directories!
        `,
        questions: [
          {
            id: 'thm1-q6',
            question: 'What is the developer secret flag hidden in the HTML source code of the homepage?',
            hint: 'Open the Target Browser tab and click "View Source" or run curl http://10.10.184.62 in terminal.',
            correctAnswer: 'ELOHIM{w3lc0m3_t0_th3_g4t3w4y_2026}',
            placeholder: 'ELOHIM{...}',
            points: 30
          },
          {
            id: 'thm1-q7',
            question: 'What restricted administrative path is disallowed in /robots.txt?',
            hint: 'Look at the Disallow directives in robots.txt.',
            correctAnswer: '/internal_admin/',
            acceptedAnswers: ['/internal_admin/', '/internal_admin', 'internal_admin'],
            placeholder: '/**************_admin/',
            points: 25
          },
          {
            id: 'thm1-q8',
            question: 'Navigate to the restricted admin directory. What is the Root Flag displayed on the console?',
            hint: 'Enter /internal_admin/ in the Target Browser address bar.',
            correctAnswer: 'ELOHIM{3nt3rpr1s3_t0p0l0gy_m4st3r_9921}',
            placeholder: 'ELOHIM{...}',
            points: 35
          }
        ]
      }
    ]
  },
  {
    id: 2,
    roomCode: 'thm-net-02',
    title: 'Room 02: Packet Analysis & Protocol Handshakes',
    description: 'Master packet sniffing and Wireshark inspection. Capture real TCP 3-Way Handshakes (SYN, SYN-ACK, ACK), ARP queries, and HTTP traffic.',
    category: 'Web Security',
    difficulty: 'Medium',
    estimatedMinutes: 30,
    tags: ['Wireshark', 'TCP Handshake', 'ARP Sniffing', 'PCAP Analysis'],
    target: {
      ip: '10.10.201.44',
      hostname: 'auth-server-secure.elohim.internal',
      os: 'Debian GNU/Linux 11 (Bullseye)',
      status: 'active',
      services: [
        { port: 22, protocol: 'tcp', service: 'ssh', version: 'OpenSSH 8.4p1', state: 'open' },
        { port: 80, protocol: 'tcp', service: 'http', version: 'nginx/1.18.0', banner: 'nginx/1.18.0', state: 'open' },
        { port: 3306, protocol: 'tcp', service: 'mysql', version: 'MySQL 5.7.35', state: 'open' }
      ],
      webPages: {
        '/': {
          title: 'Elohim Student Verification Portal',
          body: `
            <div class="space-y-4">
              <div class="p-4 bg-slate-900 border border-slate-700 rounded-xl">
                <h3 class="text-base font-bold text-white">Student Credential Verification Gateway</h3>
                <p class="text-xs text-slate-300 mt-1">Submit student ID to verify academic enrollment records.</p>
              </div>
              <form class="space-y-3" onsubmit="event.preventDefault();">
                <div>
                  <label class="block text-xs font-mono text-slate-400 mb-1">Student ID / Registration #</label>
                  <input type="text" placeholder="e.g. EA-STUDENT-01" class="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-xs text-white" />
                </div>
                <button class="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded transition">Query Registry</button>
              </form>
              <div class="text-[11px] text-slate-500 font-mono">
                <!-- Hint: Inspect the Wireshark packet capture tab to see the cleartext HTTP authorization payload! -->
              </div>
            </div>
          `,
          sourceCodeComment: '<!-- FLAG: ELOHIM{p4ck3t_sn1ff1ng_pr0t0c0l_3xp3rt} -->'
        }
      }
    },
    tasks: [
      {
        id: 'thm2-task1',
        taskNumber: 1,
        title: 'Task 1: TCP Handshake Analysis in Wireshark',
        content: `
When a client establishes a connection to a web server over TCP, it completes the **3-Way Handshake**:
1. **Client -> Server**: SYN (Synchronize)
2. **Server -> Client**: SYN-ACK (Synchronize-Acknowledge)
3. **Client -> Server**: ACK (Acknowledge)

Open the **Wireshark** tab to inspect the real captured network frames.
        `,
        questions: [
          {
            id: 'thm2-q1',
            question: 'What is the first TCP flag sent by the client when initiating a connection to port 80?',
            hint: 'Three letters representing Synchronize.',
            correctAnswer: 'SYN',
            placeholder: 'S**',
            points: 20
          },
          {
            id: 'thm2-q2',
            question: 'In the Wireshark filter bar, what filter expression is used to display only HTTP traffic?',
            hint: 'Just type the protocol name in lowercase.',
            correctAnswer: 'http',
            placeholder: 'h***',
            points: 20
          },
          {
            id: 'thm2-q3',
            question: 'Inspect Packet #4 in Wireshark (HTTP GET /). What flag is contained in the HTTP header or payload?',
            hint: 'Filter by http or click on Packet 4 to read the frame details.',
            correctAnswer: 'ELOHIM{p4ck3t_sn1ff1ng_pr0t0c0l_3xp3rt}',
            placeholder: 'ELOHIM{...}',
            points: 35
          }
        ]
      }
    ]
  }
];

export const sampleCapturedPackets: CapturedPacket[] = [
  {
    id: 1,
    time: '0.000000',
    source: '10.10.14.33',
    destination: '10.10.184.62',
    protocol: 'ARP',
    length: 42,
    info: 'Who has 10.10.184.62? Tell 10.10.14.33',
    frameDetails: {
      layer2: 'Ethernet II, Src: 00:50:56:c0:00:08, Dst: ff:ff:ff:ff:ff:ff (Broadcast)',
      layer3: 'Address Resolution Protocol (request)',
      layer4: 'Target IP: 10.10.184.62, Sender IP: 10.10.14.33'
    }
  },
  {
    id: 2,
    time: '0.001240',
    source: '10.10.184.62',
    destination: '10.10.14.33',
    protocol: 'ARP',
    length: 60,
    info: '10.10.184.62 is at 00:1a:2b:3c:4d:5e',
    frameDetails: {
      layer2: 'Ethernet II, Src: 00:1a:2b:3c:4d:5e, Dst: 00:50:56:c0:00:08',
      layer3: 'Address Resolution Protocol (reply)',
      layer4: 'Sender MAC: 00:1a:2b:3c:4d:5e, Sender IP: 10.10.184.62'
    }
  },
  {
    id: 3,
    time: '0.015230',
    source: '10.10.14.33',
    destination: '10.10.184.62',
    protocol: 'TCP',
    length: 74,
    info: '54218 → 80 [SYN] Seq=0 Win=64240 Len=0 MSS=1460',
    frameDetails: {
      layer2: 'Ethernet II, Src: 00:50:56:c0:00:08, Dst: 00:1a:2b:3c:4d:5e',
      layer3: 'Internet Protocol Version 4, Src: 10.10.14.33, Dst: 10.10.184.62',
      layer4: 'Transmission Control Protocol, Src Port: 54218, Dst Port: 80, Seq: 0, Flags: [SYN]'
    }
  },
  {
    id: 4,
    time: '0.016480',
    source: '10.10.184.62',
    destination: '10.10.14.33',
    protocol: 'TCP',
    length: 74,
    info: '80 → 54218 [SYN, ACK] Seq=0 Ack=1 Win=65160 Len=0 MSS=1460',
    frameDetails: {
      layer2: 'Ethernet II, Src: 00:1a:2b:3c:4d:5e, Dst: 00:50:56:c0:00:08',
      layer3: 'Internet Protocol Version 4, Src: 10.10.184.62, Dst: 10.10.14.33',
      layer4: 'Transmission Control Protocol, Src Port: 80, Dst Port: 54218, Seq: 0, Ack: 1, Flags: [SYN, ACK]'
    }
  },
  {
    id: 5,
    time: '0.016590',
    source: '10.10.14.33',
    destination: '10.10.184.62',
    protocol: 'TCP',
    length: 66,
    info: '54218 → 80 [ACK] Seq=1 Ack=1 Win=64240 Len=0',
    frameDetails: {
      layer2: 'Ethernet II, Src: 00:50:56:c0:00:08, Dst: 00:1a:2b:3c:4d:5e',
      layer3: 'Internet Protocol Version 4, Src: 10.10.14.33, Dst: 10.10.184.62',
      layer4: 'Transmission Control Protocol, Src Port: 54218, Dst Port: 80, Seq: 1, Ack: 1, Flags: [ACK]'
    }
  },
  {
    id: 6,
    time: '0.018900',
    source: '10.10.14.33',
    destination: '10.10.184.62',
    protocol: 'HTTP',
    length: 182,
    info: 'GET / HTTP/1.1 (User-Agent: Mozilla/5.0, Host: 10.10.184.62)',
    frameDetails: {
      layer2: 'Ethernet II, Src: 00:50:56:c0:00:08, Dst: 00:1a:2b:3c:4d:5e',
      layer3: 'Internet Protocol Version 4, Src: 10.10.14.33, Dst: 10.10.184.62',
      layer4: 'Transmission Control Protocol, Src Port: 54218, Dst Port: 80',
      payload: 'GET / HTTP/1.1\\r\\nHost: 10.10.184.62\\r\\nUser-Agent: Mozilla/5.0 (Kali Linux)\\r\\nX-Secret-Token: ELOHIM{p4ck3t_sn1ff1ng_pr0t0c0l_3xp3rt}\\r\\n\\r\\n'
    },
    hexDump: '47 45 54 20 2f 20 48 54 54 50 2f 31 2e 31 0d 0a 48 6f 73 74 3a 20 31 30 2e 31 30 2e 31 38 34 2e 36 32 0d 0a'
  },
  {
    id: 7,
    time: '0.021040',
    source: '10.10.184.62',
    destination: '10.10.14.33',
    protocol: 'HTTP',
    length: 452,
    info: 'HTTP/1.1 200 OK (text/html; charset=UTF-8)',
    frameDetails: {
      layer2: 'Ethernet II, Src: 00:1a:2b:3c:4d:5e, Dst: 00:50:56:c0:00:08',
      layer3: 'Internet Protocol Version 4, Src: 10.10.184.62, Dst: 10.10.14.33',
      layer4: 'Transmission Control Protocol, Src Port: 80, Dst Port: 54218',
      payload: 'HTTP/1.1 200 OK\\r\\nServer: Apache/2.4.52 (Ubuntu)\\r\\nContent-Type: text/html\\r\\n\\r\\n<html><body><h1>Elohim Gateway Node</h1></body></html>'
    }
  },
  {
    id: 8,
    time: '0.045100',
    source: '10.10.14.33',
    destination: '10.10.184.62',
    protocol: 'ICMP',
    length: 98,
    info: 'Echo (ping) request  id=0x1a42, seq=1/256, ttl=64',
    frameDetails: {
      layer2: 'Ethernet II, Src: 00:50:56:c0:00:08, Dst: 00:1a:2b:3c:4d:5e',
      layer3: 'Internet Protocol Version 4, Src: 10.10.14.33, Dst: 10.10.184.62',
      layer4: 'Internet Control Message Protocol, Type: 8 (Echo request), Code: 0'
    }
  },
  {
    id: 9,
    time: '0.046320',
    source: '10.10.184.62',
    destination: '10.10.14.33',
    protocol: 'ICMP',
    length: 98,
    info: 'Echo (ping) reply    id=0x1a42, seq=1/256, ttl=64 (reply to 8)',
    frameDetails: {
      layer2: 'Ethernet II, Src: 00:1a:2b:3c:4d:5e, Dst: 00:50:56:c0:00:08',
      layer3: 'Internet Protocol Version 4, Src: 10.10.184.62, Dst: 10.10.14.33',
      layer4: 'Internet Control Message Protocol, Type: 0 (Echo reply), Code: 0'
    }
  }
];

export function getThmRoomForLab(labId: number, course?: Course): ThmRoom {
  if (!course || course.id === 'course-net-01' || course.id === 'course-cyber-net-02') {
    const found = allThmRooms.find(r => r.id === labId);
    if (found) return found;
  }

  const courseKey = (course?.id || `lab-${labId}`).replace(/[^a-zA-Z0-9_-]/g, '');
  const titleLower = (course?.title || '').toLowerCase();
  const shortTitle = course?.title || `Practical Security Lab ${labId}`;

  let hash = 0;
  for (let i = 0; i < courseKey.length; i++) hash = ((hash << 5) - hash + courseKey.charCodeAt(i)) | 0;
  const octet3 = 20 + (Math.abs(hash) % 210);
  const octet4 = 10 + ((Math.abs(hash >> 3) + labId * 7) % 220);
  const targetIp = `10.10.${octet3}.${octet4}`;
  const flagToken = courseKey.slice(-6).toUpperCase();

  let domainProfile: {
    category: ThmRoom['category'];
    hostname: string;
    bannerTitle: string;
    reconCmd: string;
    secondaryLabel: string;
    secondaryHint: string;
    task2Title: string;
    task2Cmd: string;
  } = {
    category: 'CTF & Exploitation',
    hostname: `kali-range-${flagToken.toLowerCase()}.elohim.lab`,
    bannerTitle: `${shortTitle} — Cyber Range Target`,
    reconCmd: `nmap -sV -sC ${targetIp}`,
    secondaryLabel: 'SSH Port 22 & HTTP Service Assessment',
    secondaryHint: 'Check HTTP source comments or inspect /robots.txt in the Target Browser.',
    task2Title: 'Task 2: Controlled Enumeration & Flag Validation',
    task2Cmd: `curl -s http://${targetIp}/robots.txt`
  };

  if (titleLower.includes('owasp') || titleLower.includes('website') || titleLower.includes('bug bounty') || titleLower.includes('sql') || titleLower.includes('xss')) {
    domainProfile = {
      category: 'Web Security',
      hostname: `webapp-owasp-${flagToken.toLowerCase()}.elohim.lab`,
      bannerTitle: `${shortTitle} — OWASP Vulnerable Target Portal`,
      reconCmd: `nmap -p 80,443,8080 -sV ${targetIp}`,
      secondaryLabel: 'OWASP Top 10 Input Validation & Endpoint Discovery',
      secondaryHint: 'Inspect /robots.txt and HTML comments for hidden admin endpoints.',
      task2Title: 'Task 2: OWASP Endpoint Audit & Parameter Discovery',
      task2Cmd: `curl -s http://${targetIp}/`
    };
  } else if (titleLower.includes('wi-fi') || titleLower.includes('wifi') || titleLower.includes('wep') || titleLower.includes('wpa')) {
    domainProfile = {
      category: 'Networking',
      hostname: `ap-audit-${flagToken.toLowerCase()}.elohim.lab`,
      bannerTitle: `${shortTitle} — Wireless AP & Handshake Telemetry Node`,
      reconCmd: `nmap -sV ${targetIp}`,
      secondaryLabel: 'WEP/WPA2 PMKID & 4-Way Handshake Audit',
      secondaryHint: 'Open the Wireshark tab or inspect the AP Management Portal for BSSID & key flags.',
      task2Title: 'Task 2: WPA2-PSK Policy & Rogue AP Verification',
      task2Cmd: `curl -s http://${targetIp}/robots.txt`
    };
  } else if (titleLower.includes('arp') || titleLower.includes('mitm') || titleLower.includes('network hacking')) {
    domainProfile = {
      category: 'Networking',
      hostname: `lan-switch-${flagToken.toLowerCase()}.elohim.lab`,
      bannerTitle: `${shortTitle} — Layer-2 ARP & Traffic Inspection Lab`,
      reconCmd: `nmap -sV ${targetIp}`,
      secondaryLabel: 'ARP Cache Integrity & Spoofing Detection',
      secondaryHint: 'Inspect captured packets in Wireshark and check gateway logs at /robots.txt.',
      task2Title: 'Task 2: Dynamic ARP Inspection (DAI) & Packet Evidence',
      task2Cmd: `curl -s http://${targetIp}/robots.txt`
    };
  } else if (titleLower.includes('python')) {
    domainProfile = {
      category: 'CTF & Exploitation',
      hostname: `pysec-node-${flagToken.toLowerCase()}.elohim.lab`,
      bannerTitle: `${shortTitle} — Scapy & Socket Target Server`,
      reconCmd: `nmap -sV ${targetIp}`,
      secondaryLabel: 'Automated Port Scanner & HTTP Header Analyzer',
      secondaryHint: 'Run curl or inspect the Target Browser source view to retrieve the lab verification token.',
      task2Title: 'Task 2: Python Script Output & Service Fingerprint',
      task2Cmd: `curl -s http://${targetIp}/`
    };
  } else if (titleLower.includes('android')) {
    domainProfile = {
      category: 'CTF & Exploitation',
      hostname: `adb-emulator-${flagToken.toLowerCase()}.elohim.lab`,
      bannerTitle: `${shortTitle} — Android API & ADB Bridge Target`,
      reconCmd: `nmap -p 22,80,8080 -sV ${targetIp}`,
      secondaryLabel: 'APK Manifest & Insecure API Endpoint Check',
      secondaryHint: 'Enumerate the REST backend via Target Browser or curl.',
      task2Title: 'Task 2: Mobile API Token & Debug Endpoint Discovery',
      task2Cmd: `curl -s http://${targetIp}/robots.txt`
    };
  } else if (titleLower.includes('social engineering')) {
    domainProfile = {
      category: 'SOC & Defense',
      hostname: `mailsec-${flagToken.toLowerCase()}.elohim.lab`,
      bannerTitle: `${shortTitle} — Phishing Telemetry & Mail Header Range`,
      reconCmd: `nmap -sV ${targetIp}`,
      secondaryLabel: 'SPF / DKIM / DMARC & Payload Analysis',
      secondaryHint: 'Inspect the captured security portal HTML comments and /robots.txt.',
      task2Title: 'Task 2: Lure Telemetry & Defensive Control Audit',
      task2Cmd: `curl -s http://${targetIp}/robots.txt`
    };
  } else if (titleLower.includes('dark web') || titleLower.includes('anonymity') || titleLower.includes('privacy')) {
    domainProfile = {
      category: 'SOC & Defense',
      hostname: `onion-relay-${flagToken.toLowerCase()}.elohim.lab`,
      bannerTitle: `${shortTitle} — Isolated OpSec & Relay Audit Node`,
      reconCmd: `nmap -sV ${targetIp}`,
      secondaryLabel: 'DNS Leak Prevention & Metadata Isolation',
      secondaryHint: 'Inspect relay status & hidden service configuration paths.',
      task2Title: 'Task 2: Relay Metadata & OpSec Verification',
      task2Cmd: `curl -s http://${targetIp}/robots.txt`
    };
  }

  const secretFlag = `ELOHIM{${flagToken}_LAB${labId}_VERIFIED}`;
  const reconFlag = `ELOHIM{RECON_${flagToken}_PORT80}`;

  return {
    id: labId,
    roomCode: `thm-${courseKey.toLowerCase()}`,
    title: `${shortTitle} — Practical Lab #${labId}`,
    description: `Dedicated interactive AttackBox & target environment exclusively isolated for "${shortTitle}". Complete service enumeration, protocol analysis, and flag verification.`,
    category: domainProfile.category,
    difficulty: course?.difficulty === 'advanced' ? 'Hard' : course?.difficulty === 'beginner' ? 'Easy' : 'Medium',
    estimatedMinutes: 30,
    tags: [domainProfile.category, 'Course-Isolated Range', 'AttackBox Kali', 'Wireshark'],
    target: {
      ip: targetIp,
      hostname: domainProfile.hostname,
      os: 'Ubuntu Linux 22.04 LTS (Hardened Lab Container)',
      status: 'active',
      services: [
        { port: 22, protocol: 'tcp', service: 'ssh', version: 'OpenSSH 8.9p1 Ubuntu', banner: 'SSH-2.0-OpenSSH_8.9p1', state: 'open' },
        { port: 80, protocol: 'tcp', service: 'http', version: 'nginx/1.22.1', banner: `Elohim Lab HTTP (${shortTitle})`, state: 'open' },
        { port: 8080, protocol: 'tcp', service: 'http-proxy', version: 'Elohim Audit API', state: 'open' }
      ],
      webPages: {
        '/': {
          title: domainProfile.bannerTitle,
          body: `
            <div class="space-y-4">
              <div class="p-4 bg-cyan-950/40 border border-cyan-800/60 rounded-xl">
                <h3 class="text-lg font-bold text-cyan-400">${domainProfile.bannerTitle}</h3>
                <p class="text-xs text-slate-300 mt-1">Course Scope: <strong>${shortTitle}</strong> • Focus: ${domainProfile.secondaryLabel}</p>
              </div>
              <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-emerald-400">
                Verification Token Active: ${secretFlag}
              </div>
              <p class="text-xs text-slate-400">Check <a href="/robots.txt" class="text-cyan-400 underline">/robots.txt</a> for enumeration diagnostics.</p>
            </div>
          `,
          sourceCodeComment: `<!-- COURSE FLAG: ${secretFlag} -->`
        },
        '/robots.txt': {
          title: 'robots.txt',
          body: `User-agent: *\nDisallow: /audit-evidence/\n# Recon Flag: ${reconFlag}\n# Main Flag: ${secretFlag}`
        }
      },
      robotsTxt: `User-agent: *\nDisallow: /audit-evidence/\n# Recon Flag: ${reconFlag}`,
      ftpFiles: [
        { name: 'course_lab_scope.txt', content: `Isolated Lab for ${shortTitle}. Target: ${targetIp}. Flag: ${secretFlag}`, permissions: '-rw-r--r--' }
      ],
      sshUsers: [
        { user: 'labuser', pass: 'ElohimLab2026!', userFlag: reconFlag, rootFlag: secretFlag }
      ]
    },
    tasks: [
      {
        id: `${courseKey}-lab${labId}-task1`,
        taskNumber: 1,
        title: `Task 1: Target Discovery & ${domainProfile.secondaryLabel}`,
        content: `Run service discovery from your AttackBox terminal against the course's dedicated lab target:\n\`\`\`bash\n${domainProfile.reconCmd}\n\`\`\``,
        questions: [
          {
            id: `${courseKey}-lab${labId}-q1`,
            question: `What is the assigned IP address of the isolated target host for "${shortTitle}"?`,
            hint: 'Inspect the Target Host IP displayed at the top of this Cyber Range.',
            correctAnswer: targetIp,
            placeholder: '10.10.x.x',
            points: 25
          },
          {
            id: `${courseKey}-lab${labId}-q2`,
            question: 'Which TCP port serves the main HTTP web target on this machine?',
            hint: 'Standard unencrypted web port visible in nmap output.',
            correctAnswer: '80',
            placeholder: 'e.g. 80',
            points: 25
          }
        ]
      },
      {
        id: `${courseKey}-lab${labId}-task2`,
        taskNumber: 2,
        title: domainProfile.task2Title,
        content: `Inspect the web target or run the curl diagnostic command inside AttackBox:\n\`\`\`bash\n${domainProfile.task2Cmd}\n\`\`\`\n${domainProfile.secondaryHint}`,
        questions: [
          {
            id: `${courseKey}-lab${labId}-q3`,
            question: 'What is the Reconnaissance Flag returned inside /robots.txt?',
            hint: 'Open /robots.txt in the Target Browser tab or use curl.',
            correctAnswer: reconFlag,
            placeholder: 'ELOHIM{...}',
            points: 40
          },
          {
            id: `${courseKey}-lab${labId}-q4`,
            question: 'Submit the primary Course Verification Flag displayed on the target portal:',
            hint: 'Visible on the root page (/) or HTML source comment in Target Browser.',
            correctAnswer: secretFlag,
            placeholder: 'ELOHIM{...}',
            points: 60
          }
        ]
      }
    ]
  };
}
