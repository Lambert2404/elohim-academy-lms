export interface FlashcardItem {
  id: string;
  domain: 'networking' | 'cybersecurity' | 'programming';
  front: string;
  frontHint?: string;
  back: string;
  example?: string;
  visualTag: string;
}

const STORAGE_CUSTOM_FLASHCARDS_KEY = 'elohim_custom_flashcards_v1';

export const BUILTIN_FLASHCARDS: FlashcardItem[] = [
  // Networking
  {
    id: 'fc-net-router',
    domain: 'networking',
    front: 'Router (Layer 3 Device)',
    frontHint: 'Which OSI layer does a router operate at, and what does it inspect to forward packets?',
    back: 'Operates at OSI Layer 3 (Network Layer). Inspects destination IP addresses against its routing table to forward packets between distinct IP subnets/networks.',
    example: 'ip route 10.20.0.0 255.255.0.0 192.168.1.1',
    visualTag: 'L3 • Routing'
  },
  {
    id: 'fc-net-switch',
    domain: 'networking',
    front: 'Ethernet Switch (Layer 2 Device)',
    frontHint: 'How does an Ethernet switch learn where hosts live inside a LAN?',
    back: 'Operates at OSI Layer 2 (Data Link Layer). Dynamically learns source MAC addresses per switch port in a CAM/MAC table and forwards frames within the same broadcast domain.',
    example: 'show mac address-table',
    visualTag: 'L2 • Switching'
  },
  {
    id: 'fc-net-vlan',
    domain: 'networking',
    front: 'VLAN (Virtual Local Area Network — IEEE 802.1Q)',
    frontHint: 'Why do network engineers segment switches into VLANs?',
    back: 'Logically partitions one physical switch into multiple isolated Layer 2 broadcast domains (e.g., VLAN 10 Staff, VLAN 20 Students), improving security and reducing broadcast traffic.',
    example: 'switchport mode access / switchport access vlan 20',
    visualTag: '802.1Q • Segmentation'
  },
  {
    id: 'fc-net-dhcp',
    domain: 'networking',
    front: 'DHCP (DORA Process)',
    frontHint: 'What are the 4 messages exchanged when a device requests an automatic IPv4 address?',
    back: 'Dynamic Host Configuration Protocol assigns IP, Subnet Mask, Default Gateway, and DNS via 4 steps: Discover (Client) → Offer (Server) → Request (Client) → Acknowledge (Server).',
    example: 'UDP Ports 67 (Server) & 68 (Client)',
    visualTag: 'UDP 67/68 • DORA'
  },
  {
    id: 'fc-net-dns',
    domain: 'networking',
    front: 'DNS (Domain Name System)',
    frontHint: 'What problem does DNS solve across IP networks?',
    back: 'Translates human-readable domain names (e.g., elohim.academy) into numerical IPv4/IPv6 addresses using hierarchical A, AAAA, CNAME, MX, and TXT records.',
    example: 'nslookup elohim.academy | dig A elohim.academy',
    visualTag: 'UDP/TCP 53 • Naming'
  },
  {
    id: 'fc-net-tcpip',
    domain: 'networking',
    front: 'TCP vs UDP (Transport Layer)',
    frontHint: 'When should traffic use TCP instead of UDP?',
    back: 'TCP is connection-oriented (3-way handshake, sequence numbers, acknowledgments, retransmission) for reliable delivery (HTTP, SSH). UDP is connectionless and low-overhead for real-time/query traffic (DNS, VoIP).',
    example: 'SYN -> SYN-ACK -> ACK (TCP Connection Establishment)',
    visualTag: 'L4 • Transport'
  },

  // Cybersecurity
  {
    id: 'fc-sec-firewall',
    domain: 'cybersecurity',
    front: 'Stateful Firewall',
    frontHint: 'How does a stateful firewall differ from a simple stateless packet filter?',
    back: 'Tracks active connection states (NEW, ESTABLISHED, RELATED) alongside IP/port rules so return traffic for authorized outbound sessions is permitted while unsolicited inbound packets are dropped.',
    example: 'allow tcp 10.10.20.0/24 -> any:443; deny any -> internal',
    visualTag: 'Perimeter Defense'
  },
  {
    id: 'fc-sec-malware',
    domain: 'cybersecurity',
    front: 'Malware Classification',
    frontHint: 'Distinguish between a Trojan, Worm, and Ransomware.',
    back: 'Trojans disguise malicious payloads inside legitimate-looking files; Worms self-replicate across network links without user interaction; Ransomware encrypts data and demands payment for decryption keys.',
    example: 'Verify SHA-256 hashes & execute untrusted binaries only in isolated sandboxes.',
    visualTag: 'Threat Analysis'
  },
  {
    id: 'fc-sec-phishing',
    domain: 'cybersecurity',
    front: 'Phishing & Email Authentication (SPF/DKIM/DMARC)',
    frontHint: 'Which three DNS records help detect spoofed sender domains?',
    back: 'SPF authorizes sending mail server IPs, DKIM verifies cryptographic message integrity, and DMARC defines enforcement policy (none, quarantine, reject) when SPF/DKIM checks fail.',
    example: 'Inspect Authentication-Results header & hover links before authenticating.',
    visualTag: 'Social Engineering Defense'
  },
  {
    id: 'fc-sec-encryption',
    domain: 'cybersecurity',
    front: 'Symmetric vs Asymmetric Encryption',
    frontHint: 'How does TLS combine both AES and RSA/ECDHE?',
    back: 'Asymmetric cryptography (public/private keys like ECDHE/RSA) safely establishes session keys over untrusted networks; symmetric encryption (AES-GCM) then encrypts bulk data rapidly.',
    example: 'HTTPS uses TLS 1.3 handshake + AES-256-GCM stream',
    visualTag: 'Cryptography'
  },
  {
    id: 'fc-sec-siem',
    domain: 'cybersecurity',
    front: 'SIEM (Security Information & Event Management)',
    frontHint: 'What is the core role of a SIEM inside a SOC?',
    back: 'Aggregates logs from firewalls, endpoints, identity providers, and web servers into one searchable platform, correlating suspicious patterns into actionable security alerts.',
    example: 'Correlating 25 failed SSH logins followed by 1 successful root login',
    visualTag: 'SOC Monitoring'
  },

  // Programming
  {
    id: 'fc-prog-vars',
    domain: 'programming',
    front: 'Variables & Data Types',
    frontHint: 'What is the difference between a variable name and its stored value/type?',
    back: 'A variable binds a symbolic identifier to a memory location holding typed data (int, float, string, boolean, list/array) so programs can store, transform, and validate state.',
    example: 'port = 443  # int; host = "10.10.1.5"  # str',
    visualTag: 'Memory & State'
  },
  {
    id: 'fc-prog-func',
    domain: 'programming',
    front: 'Functions & Parameters',
    frontHint: 'Why decompose repeated code blocks into functions?',
    back: 'A function encapsulates reusable logic behind clear input parameters and a deterministic return value, reducing duplication and simplifying unit verification.',
    example: 'def is_valid_port(p: int) -> bool:\n    return 1 <= p <= 65535',
    visualTag: 'Modularity'
  },
  {
    id: 'fc-prog-loops',
    domain: 'programming',
    front: 'Loops (for / while)',
    frontHint: 'When do you use a bounded for-loop vs a condition-driven while-loop?',
    back: 'for-loops iterate deterministically over a sequence or known range; while-loops repeat until a dynamic state condition becomes false (always requiring a safe termination path).',
    example: 'for port in [22, 80, 443]: check_service(port)',
    visualTag: 'Control Flow'
  },
  {
    id: 'fc-prog-oop',
    domain: 'programming',
    front: 'Classes & Objects (OOP)',
    frontHint: 'How do a Class and an Instance Object relate?',
    back: 'A Class defines the blueprint (attributes/state + methods/behavior), while an Object is a concrete instance constructed from that class with its own isolated attribute values.',
    example: 'class Host:\n  def __init__(self, ip): self.ip = ip',
    visualTag: 'Object-Oriented'
  }
];

export function getAllFlashcards(): FlashcardItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_FLASHCARDS_KEY);
    if (raw) {
      const custom: FlashcardItem[] = JSON.parse(raw);
      return [...BUILTIN_FLASHCARDS, ...custom];
    }
  } catch {}
  return BUILTIN_FLASHCARDS;
}

export function saveCustomFlashcards(cards: FlashcardItem[]): void {
  try {
    localStorage.setItem(STORAGE_CUSTOM_FLASHCARDS_KEY, JSON.stringify(cards));
  } catch (e) {
    console.error('Failed to save custom flashcards', e);
  }
}

export function getCustomFlashcards(): FlashcardItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_FLASHCARDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
