export type ToolCategory = 'networking' | 'cybersecurity' | 'programming';

export interface ToolResourceItem {
  id: string;
  name: string;
  category: ToolCategory;
  vendor: string;
  summary: string;
  officialUrl: string;
  licenseType: 'Open Source' | 'Free Community' | 'Official Docs' | 'Academic';
  platforms: string[];
  usageTip?: string;
  isCustom?: boolean;
}

const CUSTOM_TOOLS_STORAGE_KEY = 'elohim_custom_tools_v1';

export const defaultToolsResources: ToolResourceItem[] = [
  // Networking Tools
  {
    id: 'tool-packet-tracer',
    name: 'Cisco Packet Tracer',
    category: 'networking',
    vendor: 'Cisco Networking Academy',
    summary: 'Desktop network simulation environment for multi-router topologies, VLANs, and Cisco IOS CLI practice.',
    officialUrl: 'https://www.netacad.com/cisco-packet-tracer',
    licenseType: 'Academic',
    platforms: ['Windows', 'macOS', 'Ubuntu Linux'],
    usageTip: 'Complements Elohim Academy web topology labs for full IOS configuration exercises.'
  },
  {
    id: 'tool-wireshark',
    name: 'Wireshark',
    category: 'networking',
    vendor: 'Wireshark Foundation',
    summary: 'Industry-standard network protocol analyzer for inspecting live Ethernet frames, TCP handshakes, DNS, and TLS traffic.',
    officialUrl: 'https://www.wireshark.org/',
    licenseType: 'Open Source',
    platforms: ['Windows', 'macOS', 'Linux'],
    usageTip: 'Filter HTTP or DNS traffic quickly using display filters like dns or tcp.port == 443.'
  },
  {
    id: 'tool-gns3',
    name: 'GNS3 Network Simulator',
    category: 'networking',
    vendor: 'GNS3',
    summary: 'Graphical network emulator supporting virtualized switches, routers, and firewall appliances.',
    officialUrl: 'https://www.gns3.com/',
    licenseType: 'Open Source',
    platforms: ['Windows', 'macOS', 'Linux'],
    usageTip: 'Pair with Wireshark packet captures between virtual links for deep protocol analysis.'
  },
  {
    id: 'tool-ietf-rfc',
    name: 'IETF RFC Standards Archive',
    category: 'networking',
    vendor: 'Internet Engineering Task Force',
    summary: 'Authoritative technical specifications for IPv4, IPv6, CIDR (RFC 4632), Private Addressing (RFC 1918), TCP, and HTTP.',
    officialUrl: 'https://datatracker.ietf.org/',
    licenseType: 'Official Docs',
    platforms: ['Web'],
    usageTip: 'Search RFC 1918 and RFC 791 to verify IPv4 addressing rules directly from standards.'
  },

  // Cybersecurity Tools
  {
    id: 'tool-kali',
    name: 'Kali Linux',
    category: 'cybersecurity',
    vendor: 'OffSec',
    summary: 'Debian-based penetration testing and security auditing distribution with pre-packaged defensive and offensive utilities.',
    officialUrl: 'https://www.kali.org/',
    licenseType: 'Open Source',
    platforms: ['VirtualBox', 'VMware', 'WSL', 'Bare Metal'],
    usageTip: 'Run inside an isolated host-only virtual lab network before testing target machines.'
  },
  {
    id: 'tool-nmap',
    name: 'Nmap Security Scanner',
    category: 'cybersecurity',
    vendor: 'Nmap Project',
    summary: 'Utility for network discovery, port enumeration, service/version fingerprinting, and security auditing.',
    officialUrl: 'https://nmap.org/',
    licenseType: 'Open Source',
    platforms: ['Windows', 'macOS', 'Linux'],
    usageTip: 'Use only against hosts and lab subnets where you hold explicit written authorization.'
  },
  {
    id: 'tool-owasp',
    name: 'OWASP Foundation & Top 10',
    category: 'cybersecurity',
    vendor: 'OWASP Foundation',
    summary: 'Global community standard documenting critical web application security risks, testing guides, and secure coding cheat sheets.',
    officialUrl: 'https://owasp.org/',
    licenseType: 'Official Docs',
    platforms: ['Web'],
    usageTip: 'Cross-reference OWASP Cheat Sheet Series when mitigating SQLi, XSS, and broken access control.'
  },
  {
    id: 'tool-burp',
    name: 'Burp Suite Community Edition',
    category: 'cybersecurity',
    vendor: 'PortSwigger',
    summary: 'HTTP/HTTPS intercepting proxy and request repeater for inspecting web application vulnerabilities in authorized labs.',
    officialUrl: 'https://portswigger.net/burp/communitydownload',
    licenseType: 'Free Community',
    platforms: ['Windows', 'macOS', 'Linux'],
    usageTip: 'Use Repeater in Web Security labs to inspect response headers and parameter sanitization.'
  },
  {
    id: 'tool-autopsy',
    name: 'Autopsy Digital Forensics',
    category: 'cybersecurity',
    vendor: 'Basis Technology / Sleuth Kit',
    summary: 'Open-source digital forensics platform for disk image timeline analysis, artifact recovery, and incident investigation.',
    officialUrl: 'https://www.autopsy.com/',
    licenseType: 'Open Source',
    platforms: ['Windows', 'macOS', 'Linux'],
    usageTip: 'Useful alongside Digital Forensics lab tracks for artifact correlation.'
  },

  // Programming & Software Engineering Resources
  {
    id: 'tool-python',
    name: 'Python 3 Official Documentation',
    category: 'programming',
    vendor: 'Python Software Foundation',
    summary: 'Language reference, standard library docs, socket/network scripting tutorials, and package management guidance.',
    officialUrl: 'https://docs.python.org/3/',
    licenseType: 'Official Docs',
    platforms: ['Windows', 'macOS', 'Linux', 'Web'],
    usageTip: 'Explore ipaddress and socket modules for automating subnet and port-reachability checks.'
  },
  {
    id: 'tool-mdn-js',
    name: 'MDN Web Docs (JavaScript & Web APIs)',
    category: 'programming',
    vendor: 'Mozilla',
    summary: 'Comprehensive reference for modern JavaScript (ES2024+), Fetch API, DOM security, and Web Cryptography.',
    officialUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    licenseType: 'Official Docs',
    platforms: ['Web'],
    usageTip: 'Use MDN to review Content-Security-Policy headers and safe client-side data handling.'
  },
  {
    id: 'tool-openjdk',
    name: 'OpenJDK / Java SE Documentation',
    category: 'programming',
    vendor: 'Oracle & OpenJDK',
    summary: 'Official Java language specifications, object-oriented design patterns, and standard API javadocs.',
    officialUrl: 'https://openjdk.org/',
    licenseType: 'Open Source',
    platforms: ['Windows', 'macOS', 'Linux'],
    usageTip: 'Practice strongly typed OOP exercises inside the Elohim Multi-Language Playground.'
  },
  {
    id: 'tool-gcc',
    name: 'GCC (C / C++ Compiler Toolchain)',
    category: 'programming',
    vendor: 'GNU Project',
    summary: 'Standard systems programming compiler documentation covering C17, modern C++, memory safety flags, and sanitizers.',
    officialUrl: 'https://gcc.gnu.org/',
    licenseType: 'Open Source',
    platforms: ['Linux', 'Windows (MinGW)', 'macOS'],
    usageTip: 'Always compile learning exercises with -Wall -Wextra to catch subtle memory bugs early.'
  },
  {
    id: 'tool-php',
    name: 'PHP Language Manual',
    category: 'programming',
    vendor: 'The PHP Group',
    summary: 'Official documentation covering server-side request handling, PDO prepared statements, and password_hash() security.',
    officialUrl: 'https://www.php.net/docs.php',
    licenseType: 'Official Docs',
    platforms: ['Windows', 'macOS', 'Linux', 'Web'],
    usageTip: 'Use PDO prepared statements whenever building database queries to prevent SQL injection.'
  }
];

export function getCustomToolsResources(): ToolResourceItem[] {
  try {
    const raw = localStorage.getItem(CUSTOM_TOOLS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getAllToolsResources(): ToolResourceItem[] {
  const custom = getCustomToolsResources();
  const customIds = new Set(custom.map((item) => item.id));
  return [...custom, ...defaultToolsResources.filter((d) => !customIds.has(d.id))];
}

export function saveCustomToolResource(item: ToolResourceItem): ToolResourceItem[] {
  const current = getCustomToolsResources().filter((t) => t.id !== item.id);
  const next = [{ ...item, isCustom: true }, ...current];
  try {
    localStorage.setItem(CUSTOM_TOOLS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function deleteCustomToolResource(id: string): ToolResourceItem[] {
  const next = getCustomToolsResources().filter((t) => t.id !== id);
  try {
    localStorage.setItem(CUSTOM_TOOLS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}
