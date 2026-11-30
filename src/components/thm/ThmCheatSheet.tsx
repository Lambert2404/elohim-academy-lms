import React, { useState } from 'react';
import { Copy, Check, Terminal, Globe, Radio, Shield, BookOpen } from 'lucide-react';

interface CheatSection {
  title: string;
  icon: any;
  items: { cmd: string; desc: string }[];
}

export const ThmCheatSheet: React.FC = () => {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const copy = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const sections: CheatSection[] = [
    {
      title: 'Nmap Port Scanning & Reconnaissance',
      icon: Terminal,
      items: [
        { cmd: 'nmap -sV <TARGET_IP>', desc: 'Service version detection on top 1000 common TCP ports' },
        { cmd: 'nmap -sC -sV <TARGET_IP>', desc: 'Run default nmap scripts and determine service versions' },
        { cmd: 'nmap -p- <TARGET_IP>', desc: 'Scan all 65,535 TCP ports for hidden non-standard services' },
        { cmd: 'nmap -sU --top-ports 20 <TARGET_IP>', desc: 'Scan top UDP services (DNS 53, DHCP 67, SNMP 161)' }
      ]
    },
    {
      title: 'Web Enumeration & HTTP Tools',
      icon: Globe,
      items: [
        { cmd: 'curl -I http://<TARGET_IP>', desc: 'Fetch HTTP response headers (Server, Set-Cookie, X-Powered-By)' },
        { cmd: 'curl http://<TARGET_IP>/robots.txt', desc: 'Inspect robots.txt for disallowed or secret directories' },
        { cmd: 'gobuster dir -u http://<TARGET_IP>/ -w common.txt', desc: 'Brute-force hidden paths, directories, and endpoints' },
        { cmd: "admin' OR 1=1--", desc: 'Classic SQL injection authentication bypass payload' }
      ]
    },
    {
      title: 'Wireshark & Packet Filters',
      icon: Radio,
      items: [
        { cmd: 'http', desc: 'Filter all cleartext Hypertext Transfer Protocol frames' },
        { cmd: 'tcp.flags.syn == 1 && tcp.flags.ack == 0', desc: 'Filter TCP SYN connection initiation packets' },
        { cmd: 'ip.addr == <TARGET_IP>', desc: 'Filter packets where target IP is either source or destination' },
        { cmd: 'arp or icmp', desc: 'Inspect Layer 2 address resolution and ping echo packets' }
      ]
    },
    {
      title: 'Host Networking & Diagnostic Commands',
      icon: Shield,
      items: [
        { cmd: 'ipconfig /all (or ifconfig)', desc: 'Display all network adapters, IP addresses, and MAC addresses' },
        { cmd: 'ping -c 4 <TARGET_IP>', desc: 'Send 4 ICMP Echo Requests to verify end-to-end reachability' },
        { cmd: 'arp -a', desc: 'Display local ARP table mapping IPv4 addresses to physical MAC addresses' },
        { cmd: 'ssh <user>@<TARGET_IP>', desc: 'Establish encrypted SSH shell session to remote Linux host' }
      ]
    }
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-slate-950 p-4 sm:p-6 text-slate-200">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
          <div className="flex items-center gap-2 text-xs text-amber-400 font-mono font-bold uppercase tracking-wider mb-2">
            <BookOpen className="w-4 h-4" />
            <span>Cyber Range Reference Manual</span>
          </div>
          <h2 className="text-xl font-bold text-white">TryHackMe Command Cheat Sheet</h2>
          <p className="text-xs text-slate-300 mt-1">
            Essential penetration testing, packet analysis, and network troubleshooting commands. Click any command to copy it directly to your clipboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections.map((sec, i) => {
            const Icon = sec.icon;
            return (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-xs font-bold text-cyan-400">
                  <Icon className="w-4 h-4" />
                  <span>{sec.title}</span>
                </div>

                <div className="space-y-2.5">
                  {sec.items.map((item, itemIdx) => {
                    const isCopied = copiedCmd === item.cmd;
                    return (
                      <div
                        key={itemIdx}
                        onClick={() => copy(item.cmd)}
                        className="group p-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/50 cursor-pointer transition"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <code className="text-xs font-mono font-bold text-amber-300 group-hover:text-cyan-300 transition truncate">
                            {item.cmd}
                          </code>
                          <button className="text-slate-500 group-hover:text-cyan-400 shrink-0">
                            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                          {item.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
