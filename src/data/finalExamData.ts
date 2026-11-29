import type { Question } from '../types/curriculum';

export const finalExamQuestions: Question[] = [
  {
    id: 'fe-1',
    type: 'multiple-choice',
    question: 'What is the primary fundamental objective of connecting computers in a network?',
    options: [
      'To increase physical hardware weight',
      'To enable resource, data, and service sharing among interconnected systems',
      'To permanently replace the need for electricity',
      'To eliminate computer operating systems'
    ],
    correctAnswer: 1,
    explanation: 'The fundamental objective of computer networking is to enable devices to share data, services, software, and hardware resources efficiently.'
  },
  {
    id: 'fe-2',
    type: 'multiple-choice',
    question: 'Which of the following is considered an Intermediary Device rather than an End Device?',
    options: ['Database Server', 'Ethernet Switch', 'Network Laser Printer', 'Smart Television'],
    correctAnswer: 1,
    explanation: 'An Ethernet switch is an intermediary device that forwards frames between hosts in a local area network.'
  },
  {
    id: 'fe-3',
    type: 'multiple-choice',
    question: 'Which network topology connects all hosts directly to a central networking device, ensuring that a single cable failure does not disable the entire network?',
    options: ['Bus Topology', 'Ring Topology', 'Star Topology', 'Linear Chain Topology'],
    correctAnswer: 2,
    explanation: 'In a Star topology, each device connects directly to a central switch. A cable failure isolates only that single node.'
  },
  {
    id: 'fe-4',
    type: 'multiple-choice',
    question: 'What is the maximum certified length of a standard horizontal Category 6 Unshielded Twisted-Pair (UTP) copper Ethernet cable run?',
    options: ['50 meters (164 feet)', '100 meters (328 feet)', '250 meters (820 feet)', '500 meters (1,640 feet)'],
    correctAnswer: 1,
    explanation: 'Standard TIA/EIA Ethernet specifications limit horizontal twisted-pair copper cable runs to 100 meters (328 feet).'
  },
  {
    id: 'fe-5',
    type: 'multiple-choice',
    question: 'Why are fiber optic cables completely immune to electromagnetic interference (EMI)?',
    options: [
      'They transmit digital data as pulses of light through glass rather than electrical currents through copper',
      'They operate at cryogenic temperatures',
      'They use thicker gold shielding jackets',
      'They operate only over wireless radio frequencies'
    ],
    correctAnswer: 0,
    explanation: 'Fiber optics transmit light pulses through glass or plastic cores, making them inherently immune to electrical and electromagnetic noise.'
  },
  {
    id: 'fe-6',
    type: 'multiple-choice',
    question: 'What is the correct protocol data unit (PDU) name at Layer 3 (Network Layer) of the OSI model?',
    options: ['Frame', 'Packet', 'Segment', 'Bit'],
    correctAnswer: 1,
    explanation: 'At Layer 3 (Network Layer), the encapsulated PDU containing IP headers is called a Packet.'
  },
  {
    id: 'fe-7',
    type: 'multiple-choice',
    question: 'Which layer of the OSI model is responsible for physical MAC addressing and error detection via Frame Check Sequence (FCS)?',
    options: ['Physical Layer (Layer 1)', 'Data Link Layer (Layer 2)', 'Network Layer (Layer 3)', 'Transport Layer (Layer 4)'],
    correctAnswer: 1,
    explanation: 'Layer 2 (Data Link Layer) adds source and destination physical MAC addresses and calculates the FCS/CRC checksum.'
  },
  {
    id: 'fe-8',
    type: 'multiple-choice',
    question: 'How many total bits make up a standard physical Media Access Control (MAC) address?',
    options: ['16 bits', '32 bits', '48 bits', '64 bits'],
    correctAnswer: 2,
    explanation: 'A MAC address consists of 48 bits (6 bytes), represented as 12 hexadecimal characters.'
  },
  {
    id: 'fe-9',
    type: 'multiple-choice',
    question: 'What action does an unmanaged Ethernet switch take when it receives a frame addressed to an unknown destination MAC address?',
    options: [
      'It discards the frame immediately',
      'It sends an ICMP error packet to the sender',
      'It floods the frame out all active ports except the port it arrived on',
      'It shuts down its power supply'
    ],
    correctAnswer: 2,
    explanation: 'When a switch encounters an unknown destination MAC, it performs an unknown unicast flood out all ports in the broadcast domain except the ingress port.'
  },
  {
    id: 'fe-10',
    type: 'multiple-choice',
    question: 'Which of the following IPv4 addresses belongs to an RFC 1918 private address range?',
    options: ['8.8.4.4', '172.20.15.5', '198.51.100.1', '203.0.113.25'],
    correctAnswer: 1,
    explanation: '172.20.15.5 falls within the RFC 1918 Class B private address space (172.16.0.0 to 172.31.255.255).'
  },
  {
    id: 'fe-11',
    type: 'multiple-choice',
    question: 'What is the purpose of an IPv4 Subnet Mask?',
    options: [
      'To encrypt user email passwords',
      'To distinguish which portion of the 32-bit address is the Network ID and which is the Host ID',
      'To increase the physical bandwidth of the network card',
      'To permanently lock a computer desktop'
    ],
    correctAnswer: 1,
    explanation: 'A subnet mask delineates the network boundary by marking network bits with 1s and host bits with 0s.'
  },
  {
    id: 'fe-12',
    type: 'multiple-choice',
    question: 'Given an IP address of 192.168.1.55 and Subnet Mask 255.255.255.0 (/24), what is the Network ID?',
    options: ['192.168.1.0', '192.168.0.0', '192.168.1.55', '192.168.1.255'],
    correctAnswer: 0,
    explanation: 'Bitwise ANDing 192.168.1.55 with 255.255.255.0 yields network address 192.168.1.0.'
  },
  {
    id: 'fe-13',
    type: 'multiple-choice',
    question: 'What is the primary role of a host\'s configured Default Gateway?',
    options: [
      'To translate domain names to IP addresses',
      'To provide an exit router interface for traffic destined for remote networks outside the local subnet',
      'To automatically assign IP addresses to new clients',
      'To scan incoming files for computer viruses'
    ],
    correctAnswer: 1,
    explanation: 'The Default Gateway is the local router interface that forwards packets destined for IP subnets outside the local broadcast domain.'
  },
  {
    id: 'fe-14',
    type: 'multiple-choice',
    question: 'Which of the following characteristics distinguishes TCP from UDP?',
    options: [
      'TCP is connectionless and unacknowledged',
      'TCP is connection-oriented, guarantees delivery, and retransmits lost segments',
      'TCP has an 8-byte header, while UDP has a 20-byte header',
      'TCP is only used for streaming live audio'
    ],
    correctAnswer: 1,
    explanation: 'TCP is connection-oriented, reliable, orders packets using sequence numbers, and retransmits missing segments.'
  },
  {
    id: 'fe-15',
    type: 'multiple-choice',
    question: 'What are the three TCP control flags exchanged during the connection establishment handshake?',
    options: ['START, ACK, READY', 'SYN, SYN-ACK, ACK', 'PING, PONG, CONNECT', 'REQ, RES, DONE'],
    correctAnswer: 1,
    explanation: 'The TCP Three-Way Handshake consists of SYN, SYN-ACK, and ACK.'
  },
  {
    id: 'fe-16',
    type: 'multiple-choice',
    question: 'Which network protocol translates human-readable domain names (like elohim.academy) into numeric IP addresses?',
    options: ['DHCP', 'DNS', 'HTTP', 'ARP'],
    correctAnswer: 1,
    explanation: 'The Domain Name System (DNS) resolves hostnames to numeric IP addresses.'
  },
  {
    id: 'fe-17',
    type: 'multiple-choice',
    question: 'Which four messages comprise the standard DHCP address allocation lease process (DORA)?',
    options: [
      'Discover, Offer, Request, Acknowledge',
      'Demand, Obtain, Register, Accept',
      'Define, Open, Route, Allocate',
      'Detect, Order, Receive, Approve'
    ],
    correctAnswer: 0,
    explanation: 'DORA stands for Discover, Offer, Request, and Acknowledge.'
  },
  {
    id: 'fe-18',
    type: 'multiple-choice',
    question: 'What network protocol resolves a known Layer 3 IP address to an unknown Layer 2 physical MAC address on a local network?',
    options: ['DNS', 'ICMP', 'ARP (Address Resolution Protocol)', 'DHCP'],
    correctAnswer: 2,
    explanation: 'Address Resolution Protocol (ARP) maps an IPv4 address to a physical MAC address on a local broadcast domain.'
  },
  {
    id: 'fe-19',
    type: 'multiple-choice',
    question: 'Which of the following protocols operates over TCP port 443 to deliver encrypted web communications?',
    options: ['HTTP', 'HTTPS', 'SSH', 'FTP'],
    correctAnswer: 1,
    explanation: 'HTTPS (HTTP over TLS/SSL) uses TCP port 443 to secure web browsing.'
  },
  {
    id: 'fe-20',
    type: 'multiple-choice',
    question: 'Which wireless encryption protocol standard provides modern, robust security for home and enterprise Wi-Fi networks?',
    options: ['WEP', 'WPA-TKIP', 'WPA2 / WPA3 with AES encryption', 'Plaintext Open'],
    correctAnswer: 2,
    explanation: 'WPA2 and WPA3 with AES encryption provide strong cryptographic protection for wireless networks.'
  },
  {
    id: 'fe-21',
    type: 'multiple-choice',
    question: 'Which set of 2.4 GHz wireless channels are non-overlapping?',
    options: ['Channels 1, 6, and 11', 'Channels 2, 4, and 6', 'Channels 1, 2, and 3', 'Channels 7, 8, and 9'],
    correctAnswer: 0,
    explanation: 'Channels 1, 6, and 11 are the three non-overlapping channels in the 2.4 GHz frequency band.'
  },
  {
    id: 'fe-22',
    type: 'multiple-choice',
    question: 'If a computer network adapter displays an IPv4 address starting with 169.254.x.x, what does this indicate?',
    options: [
      'The host has obtained a valid public IP from an ISP',
      'The host failed to receive a response from a DHCP server and assigned itself an APIPA address',
      'The network switch is running at gigabit speeds',
      'The computer hard drive is corrupted'
    ],
    correctAnswer: 1,
    explanation: '169.254.0.0/16 is the APIPA range assigned automatically when a DHCP client receives no DHCP offers.'
  },
  {
    id: 'fe-23',
    type: 'multiple-choice',
    question: 'Which diagnostic command sends ICMP Echo Request packets to test Layer 3 reachability to a remote host?',
    options: ['ipconfig', 'ping', 'tracert', 'nslookup'],
    correctAnswer: 1,
    explanation: 'The ping utility sends ICMP Echo Requests and listens for ICMP Echo Replies to test network connectivity and latency.'
  },
  {
    id: 'fe-24',
    type: 'multiple-choice',
    question: 'Which diagnostic utility displays the hop-by-hop path of routers that a packet traverses to reach a remote destination?',
    options: ['arp -a', 'tracert (traceroute)', 'netstat', 'ipconfig'],
    correctAnswer: 1,
    explanation: 'tracert (traceroute) displays each intermediate router hop and its round-trip latency along the path to the destination.'
  },
  {
    id: 'fe-25',
    type: 'multiple-choice',
    question: 'In the CIA Triad of network security, what does the "I" stand for?',
    options: ['Identification', 'Integrity', 'Inspection', 'Isolation'],
    correctAnswer: 1,
    explanation: 'The CIA Triad stands for Confidentiality, Integrity, and Availability.'
  },
  {
    id: 'fe-26',
    type: 'scenario',
    question: 'PC1 has IP 192.168.1.10/24 and Gateway 192.168.1.1. It can ping other computers in the office, but cannot ping 8.8.8.8. Pinging 192.168.1.1 returns "Request timed out". What is the most probable cause?',
    options: [
      'The DNS server is down',
      'The router default gateway (192.168.1.1) is powered off or disconnected from the switch',
      'The PC1 keyboard is unplugged',
      'The subnet mask on PC1 is invalid'
    ],
    correctAnswer: 1,
    explanation: 'Inability to ping the default gateway while local host communication works indicates that the router interface or link to the switch is offline.'
  },
  {
    id: 'fe-27',
    type: 'scenario',
    question: 'A user types "http://intranet.local" into a browser and receives "Server Not Found". However, entering "http://192.168.1.50" immediately loads the page. Which service is failing?',
    options: ['Web Server (HTTP)', 'Domain Name System (DNS)', 'Ethernet Switching', 'Physical Cabling'],
    correctAnswer: 1,
    explanation: 'Because loading via IP succeeds, the web server and network pathways are healthy. The failure to resolve the name confirms a DNS issue.'
  },
  {
    id: 'fe-28',
    type: 'true-false',
    question: 'True or False: A host computer configured with IP 192.168.1.20 and mask 255.255.255.0 can communicate directly with a host configured with IP 192.168.2.20 and mask 255.255.255.0 without passing through a router.',
    options: ['True', 'False'],
    correctAnswer: 1,
    explanation: 'False. 192.168.1.20 and 192.168.2.20 reside on different subnets (/24) and require a Layer 3 router or gateway to forward packets between them.'
  },
  {
    id: 'fe-29',
    type: 'multiple-choice',
    question: 'What security strategy deploys multiple overlapping controls (firewalls, segmentation, endpoint security, strong passwords, user education) to protect assets?',
    options: ['Defense-in-Depth', 'Single Point of Failure', 'Security through Obscurity', 'Zero Defense'],
    correctAnswer: 0,
    explanation: 'Defense-in-Depth is the practice of layering multiple defensive security controls across an organization.'
  },
  {
    id: 'fe-30',
    type: 'multiple-choice',
    question: 'Which well-known port is used by Secure Shell (SSH) for encrypted administrative terminal connections?',
    options: ['Port 20', 'Port 22', 'Port 23', 'Port 80'],
    correctAnswer: 1,
    explanation: 'SSH operates over TCP port 22, providing encrypted remote terminal sessions.'
  }
];
