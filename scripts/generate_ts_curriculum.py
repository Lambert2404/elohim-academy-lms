import json
import re

with open("processed_videos.json", "r", encoding="utf-8") as f:
    videos = json.load(f)

# Specific curated checkpoint questions for all 28 topics
checkpoints_db = {
    1: {
        "desc": "Foundational introduction to computer networks, resource sharing, and modern connectivity.",
        "objectives": ["Define what a computer network is.", "Understand why networks are essential in computing.", "Identify end-user devices and network communication."],
        "q1": ("What is the primary definition of a computer network?", ["Connecting devices to share data and resources", "A hardware processor cooling unit", "An isolated offline computer hard drive", "A type of physical motherboard cable"], 0, "A computer network is the practice of interconnecting two or more devices to share information, services, and hardware resources."),
        "q2": ("Which of the following is an everyday example of computer networking?", ["Browsing a website hosted on a remote server", "Writing on a physical notepad", "Changing the battery in an analog clock", "Unplugging a computer power cord"], 0, "Browsing websites, sending emails, and streaming media all rely on client-server computer networks.")
    },
    2: {
        "desc": "Exploration of network categorizations including LAN, WAN, MAN, PAN, and SAN architectures.",
        "objectives": ["Differentiate between LAN, WAN, and PAN networks.", "Understand geographical constraints of network classifications.", "Recognize enterprise vs personal network architectures."],
        "q1": ("Which network classification spans a small geographical area such as a single home or office?", ["Local Area Network (LAN)", "Wide Area Network (WAN)", "Global Area Network (GAN)", "Interplanetary Network (IPN)"], 0, "A Local Area Network (LAN) operates over a limited physical area like a home, school laboratory, or office floor."),
        "q2": ("What type of network is typically created when connecting Bluetooth headphones to a smartphone?", ["Personal Area Network (PAN)", "Wide Area Network (WAN)", "Metropolitan Area Network (MAN)", "Storage Area Network (SAN)"], 0, "A PAN (Personal Area Network) covers personal devices in the immediate vicinity of an individual.")
    },
    3: {
        "desc": "Comprehensive comparison between Local Area Networks (LAN) and Wide Area Networks (WAN).",
        "objectives": ["Identify the structural differences between LANs and WANs.", "Understand how WAN technologies connect remote geographic offices.", "Recognize the Internet as the world's largest public WAN."],
        "q1": ("What is the most accurate distinction between a LAN and a WAN?", ["LANs cover local sites; WANs interconnect geographically dispersed locations", "LANs only use wireless; WANs only use fiber", "LANs do not require IP addresses; WANs do", "LANs can only connect two devices"], 0, "LANs serve localized sites, whereas WANs connect disparate offices across cities, states, or continents through service providers."),
        "q2": ("Which is considered the largest and most well-known public WAN in existence?", ["The Global Internet", "A campus university Wi-Fi", "A home printer Bluetooth connection", "An internal corporate intranet switch"], 0, "The Internet is the ultimate interconnected global collection of public and private Wide Area Networks.")
    },
    4: {
        "desc": "Hands-on breakdown of how a simple home or office network passes packets between devices.",
        "objectives": ["Trace data flow from a PC to an access point and router.", "Understand default gateways in small networks.", "Identify physical connection points."],
        "q1": ("In a simple home network, which device routes packets from your local devices to your Internet Service Provider (ISP)?", ["The Home Gateway / Router", "A passive USB hub", "The computer monitor", "The network patch cable"], 0, "The home router serves as the default gateway connecting the private local network to the public ISP network."),
        "q2": ("What does a client PC need to communicate outside its immediate local network?", ["A configured Default Gateway IP", "A dedicated server CPU", "An analog modem dialer", "A secondary optical drive"], 0, "The default gateway IP directs traffic destined for remote network addresses.")
    },
    5: {
        "desc": "Deep dive into physical Media Access Control (MAC) addresses, Layer 2 hardware identifiers, and NICs.",
        "objectives": ["Understand the 48-bit hexadecimal MAC address structure.", "Differentiate between physical MAC addresses and logical IP addresses.", "Learn how network switches utilize MAC addresses."],
        "q1": ("How many bits make up a standard physical Media Access Control (MAC) address?", ["48 bits (6 octets/bytes)", "32 bits", "128 bits", "64 bits"], 0, "MAC addresses are 48 bits long, usually represented in hexadecimal format (e.g., 00:1A:2B:3C:4D:5E)."),
        "q2": ("Can two physical network interfaces on the same network have the exact same factory MAC address?", ["No, MAC addresses are globally unique hardware identifiers", "Yes, all laptops share identical MACs", "Yes, MACs change on every reboot", "Only if they use Wi-Fi"], 0, "Manufacturers hardcode unique Organizationally Unique Identifiers (OUI) ensuring physical MAC uniqueness.")
    },
    6: {
        "desc": "Hardware device examination: Functions and differences between Routers, Switches, and Modems.",
        "objectives": ["Distinguish Layer 2 switching from Layer 3 routing.", "Understand signal modulation in modems.", "Identify correct device deployment in network topologies."],
        "q1": ("What is the primary function of an Ethernet switch in a local network?", ["Forwarding frames between local devices based on MAC addresses", "Modulating analog signals onto fiber optics", "Assigning public DNS domain names", "Encrypting passwords on hard drives"], 0, "Switches maintain MAC address tables to deliver Layer 2 frames directly to designated port recipients."),
        "q2": ("At which layer does a standard network router primarily operate to forward packets between different subnets?", ["Layer 3 (Network Layer)", "Layer 1 (Physical Layer)", "Layer 7 (Application Layer)", "Layer 2 (Data Link Layer)"], 0, "Routers inspect Layer 3 IP headers to determine path selection across different networks.")
    },
    7: {
        "desc": "Architecture comparison: Centralized Client-Server models vs decentralized Peer-to-Peer (P2P) systems.",
        "objectives": ["Contrast centralized server administration with distributed P2P sharing.", "Identify common client-server and P2P protocols.", "Evaluate security and reliability trade-offs."],
        "q1": ("In a client-server architecture, what is the role of the client?", ["To request services or data from a central server", "To store all enterprise databases", "To physically route Internet backbones", "To supply electric power to switches"], 0, "Clients initiate requests for resources, services, or web pages hosted on servers."),
        "q2": ("What characterizes a Peer-to-Peer (P2P) network model?", ["Each computer can act as both a client and a server", "Only one central supercomputer exists", "Computers cannot share any files", "Clients require dedicated proxy cards"], 0, "In P2P architectures, participating nodes share resources directly without requiring a centralized server.")
    },
    8: {
        "desc": "Simple network analysis Part 2: Packet addressing, encapsulation, and interface negotiation.",
        "objectives": ["Understand port negotiation and link speed.", "Trace message addressing from sender to receiver.", "Observe frame structure components."],
        "q1": ("What process happens when two devices connect to agree on the highest common speed and duplex mode?", ["Auto-Negotiation", "DNS Forwarding", "DHCP Snooping", "Port Mirroring"], 0, "Auto-negotiation enables network interfaces to automatically configure speed (10/100/1000 Mbps) and duplex settings."),
        "q2": ("Why is Full Duplex superior to Half Duplex Ethernet?", ["It allows simultaneous bidirectional transmission without collisions", "It consumes zero electrical power", "It replaces the need for IP addressing", "It restricts bandwidth to 10 Mbps"], 0, "Full Duplex enables concurrent transmission and reception on dedicated cable pairs.")
    },
    9: {
        "desc": "Star Topology: Central hub/switch architecture, operational benefits, and fault tolerance.",
        "objectives": ["Understand the central switch layout in star topologies.", "Analyze single-point-of-failure vulnerabilities.", "Explain why Star is the dominant modern LAN topology."],
        "q1": ("What is the central device in a modern wired star topology LAN?", ["An Ethernet Switch", "A coaxial terminator", "A client workstation", "A serial printer"], 0, "Modern star topologies connect all peripheral hosts via dedicated point-to-point cables to a central switch."),
        "q2": ("If one cable breaks in a star topology, what happens to the remaining hosts on the network?", ["Only that disconnected host loses connectivity; others continue operating", "The entire network immediately crashes", "All IP addresses are wiped", "The switch catches fire"], 0, "Star topologies provide localized fault isolation—a break in one branch does not bring down the entire network.")
    },
    10: {
        "desc": "Legacy Bus Topology: Shared backbone coaxial media, reflections, and termination.",
        "objectives": ["Understand linear bus architecture and shared media.", "Explain the necessity of 50-ohm terminators.", "Analyze collision vulnerabilities in bus designs."],
        "q1": ("What must be placed at both physical ends of a linear bus network cable?", ["Terminators (to prevent signal bounce/reflection)", "Secondary switches", "USB ports", "Wireless antennas"], 0, "Terminators absorb electrical signals at cable ends to prevent signal reflection that corrupts data transmissions."),
        "q2": ("What major vulnerability exists in a physical bus topology?", ["A break in the central backbone cable halts all communication on the segment", "Hosts cannot run Windows", "Packets travel at the speed of sound", "Only one device can ever be plugged in"], 0, "Any break in the linear trunk cable causes signal reflection, rendering the whole bus inoperable.")
    },
    11: {
        "desc": "Ring Topology: Token passing protocol, unidirectional data flow, and dual-ring redundancy.",
        "objectives": ["Explain closed-loop circular data paths.", "Understand Token Ring deterministic transmission.", "Compare single vs dual-ring fault recovery."],
        "q1": ("How did classic Token Ring networks control which computer was permitted to transmit data?", ["By passing a special digital token frame sequentially around the ring", "By random broadcast shouting", "By relying on DNS servers", "By measuring cable temperature"], 0, "A station can only transmit when it possesses the free token, eliminating collisions."),
        "q2": ("What technique does FDDI or modern metro dual-ring topology use to survive a fiber cut?", ["Counter-rotating ring wrapping", "Re-routing packets through Wi-Fi", "Shutting down the power grid", "Manual coaxial splicing"], 0, "Dual rings wrap back onto the secondary counter-rotating ring to maintain continuity.")
    },
    12: {
        "desc": "Mesh Topology: Full mesh vs partial mesh, redundant links, and high-availability design.",
        "objectives": ["Calculate link formulas: n(n-1)/2 for full mesh.", "Identify critical infrastructure where mesh is required.", "Understand cost vs redundancy trade-offs."],
        "q1": ("In a Full Mesh network with 5 routers, how many dedicated direct physical links are required? (Formula: n(n-1)/2)", ["10 links", "5 links", "20 links", "25 links"], 0, "Using the formula 5*(5-1)/2 = 10 physical point-to-point links."),
        "q2": ("Why are Full Mesh topologies rarely deployed across hundreds of desktop PCs?", ["Cabling costs and interface port requirements become prohibitively high", "Mesh networks cannot transmit data", "Mesh topologies only work outdoors", "PCs reject redundant connections"], 0, "While offering optimal redundancy, full mesh port and cabling complexity scales quadratically.")
    },
    13: {
        "desc": "Hybrid Topology: Combining star, mesh, and tree structures in enterprise networks.",
        "objectives": ["Identify real-world hybrid combinations like Star-Bus and Star-Ring.", "Design scalable multi-tier enterprise layouts.", "Optimize cost and performance."],
        "q1": ("What is a Hybrid Topology?", ["A network topology that integrates two or more different fundamental topologies", "A network that only connects hybrid electric cars", "A network without any cables or radio waves", "A network consisting of a single PC"], 0, "Hybrid topologies combine two or more structures (such as star-wired switches connected across a mesh core)."),
        "q2": ("Which common hybrid design features multiple star networks interconnected by a central backbone?", ["Star-Bus or Extended Star Topology", "Pure Ring Topology", "Point-to-Point serial link", "Ad-hoc peer group"], 0, "Extended star topologies interconnect multiple access-layer star switches via high-speed distribution switches.")
    },
    14: {
        "desc": "IPv4 Addressing: 32-bit dotted-decimal structure, octets, and address classes.",
        "objectives": ["Understand 32-bit binary structure across 4 octets.", "Distinguish between Public and Private IPv4 addresses (RFC 1918).", "Identify Network and Host portions."],
        "q1": ("What is the total number of binary bits in a standard IPv4 address?", ["32 bits", "64 bits", "128 bits", "16 bits"], 0, "An IPv4 address consists of 32 bits arranged into four 8-bit octets separated by dots."),
        "q2": ("Which IPv4 address range is designated for private local networks according to RFC 1918?", ["192.168.0.0 to 192.168.255.255", "8.8.8.0 to 8.8.8.255", "1.1.1.0 to 1.1.1.255", "256.0.0.0 to 256.255.255.255"], 0, "192.168.0.0/16, along with 10.0.0.0/8 and 172.16.0.0/12, are reserved private non-routable address spaces.")
    },
    15: {
        "desc": "Subnetting Fundamentals: Subnet masks, network prefixes (CIDR), and IP segmentation.",
        "objectives": ["Calculate network IDs and broadcast addresses.", "Interpret slash notation (/24, /26, /30).", "Prevent broadcast domain congestion."],
        "q1": ("What is the primary role of a Subnet Mask?", ["To define which bits belong to the Network portion and which belong to the Host portion", "To encrypt emails", "To configure Wi-Fi passwords", "To speed up computer RAM"], 0, "The subnet mask performs a bitwise AND operation to identify the host's subnet boundary."),
        "q2": ("In a standard /24 subnet (255.255.255.0), how many usable host IP addresses are available?", ["254 usable hosts (256 - 2 reserved for Network ID and Broadcast)", "256 usable hosts", "128 usable hosts", "512 usable hosts"], 0, "Formula 2^8 - 2 = 254 usable host addresses, with .0 reserved for Network ID and .255 for Broadcast.")
    },
    16: {
        "desc": "Essential Command Line Diagnostic Tools: ping, ipconfig, tracert, arp, and nslookup.",
        "objectives": ["Verify IP settings with ipconfig /all.", "Test end-to-end latency with ping (ICMP).", "Trace gateway hops with tracert/traceroute."],
        "q1": ("Which Windows command-line utility displays the computer's active IP address, subnet mask, and default gateway?", ["ipconfig", "format c:", "dir /s", "taskkill"], 0, "Running 'ipconfig' (or 'ipconfig /all') displays complete network adapter configuration details."),
        "q2": ("What network protocol is used by the 'ping' command to verify reachability between two hosts?", ["ICMP (Internet Control Message Protocol)", "FTP", "SMTP", "POP3"], 0, "Ping sends ICMP Echo Request packets and listens for ICMP Echo Replies to test connectivity.")
    },
    17: {
        "desc": "The 7-Layer OSI Reference Model: Physical, Data Link, Network, Transport, Session, Presentation, Application.",
        "objectives": ["List and define all 7 OSI reference layers.", "Understand data encapsulation and de-encapsulation.", "Map protocols to corresponding OSI layers."],
        "q1": ("Which OSI layer is directly responsible for logical IP addressing and routing packets across networks?", ["Layer 3 (Network Layer)", "Layer 1 (Physical Layer)", "Layer 5 (Session Layer)", "Layer 7 (Application Layer)"], 0, "Layer 3 handles logical addressing (IPv4/IPv6) and best-path determination across routers."),
        "q2": ("What Protocol Data Unit (PDU) exists at the Data Link layer (Layer 2)?", ["Frame", "Packet", "Segment", "Bits"], 0, "Layer 2 encapsulates data into Frames containing source and destination MAC addresses.")
    },
    18: {
        "desc": "What is a Protocol: Communication rules, syntax, semantics, and standard RFC specifications.",
        "objectives": ["Explain why protocols are necessary for communication.", "Identify open standard standards bodies (IETF, IEEE, ISO).", "Understand error checking and packet structure."],
        "q1": ("In computer networking, what is a protocol?", ["An agreed-upon set of rules and standards for formatting and processing data", "A type of physical copper wire", "A computer brand", "A monitor resolution setting"], 0, "Protocols define standard rules that enable diverse operating systems and devices to communicate seamlessly."),
        "q2": ("Which international organization is primarily responsible for publishing Internet RFC standards?", ["IETF (Internet Engineering Task Force)", "NASA", "US Postal Service", "Bluetooth SIG"], 0, "The IETF develops open standards and publishes Request for Comments (RFC) specifications.")
    },
    19: {
        "desc": "The TCP/IP Model: The 4-layer architectural internet suite compared to the theoretical OSI model.",
        "objectives": ["Map Application, Transport, Internet, and Network Access layers.", "Understand TCP three-way handshake (SYN, SYN-ACK, ACK).", "Contrast TCP connection-oriented vs UDP connectionless transport."],
        "q1": ("What are the 4 layers of the operational TCP/IP protocol suite?", ["Application, Transport, Internet, Network Access", "Physical, Mac, Windows, Linux", "Hardware, Software, Firmware, User", "LAN, WAN, MAN, PAN"], 0, "The TCP/IP suite condenses network communication into Application, Transport, Internet, and Network Access layers."),
        "q2": ("What mechanism does TCP use to establish a reliable connection before transmitting data?", ["Three-Way Handshake (SYN, SYN-ACK, ACK)", "UDP Broadcast Shout", "DNS Query", "ARP Resolution"], 0, "TCP initializes reliable data transmission through a synchronized three-way handshake.")
    },
    20: {
        "desc": "HTTP & HTTPS: World Wide Web protocols, ports 80/443, SSL/TLS encryption, and web requests.",
        "objectives": ["Explain client-server HTTP request/response methods (GET, POST).", "Understand how HTTPS encrypts traffic via TLS.", "Recognize standard default web server port numbers."],
        "q1": ("What is the primary security advantage of HTTPS over standard HTTP?", ["HTTPS encrypts transmitted data using TLS/SSL to prevent eavesdropping", "HTTPS eliminates computer viruses", "HTTPS makes websites load with zero electricity", "HTTPS removes the need for web browsers"], 0, "HTTPS (port 443) provides cryptographic encryption and server authentication to protect data in transit."),
        "q2": ("What default port number is used for unencrypted HTTP web traffic?", ["Port 80", "Port 22", "Port 53", "Port 25"], 0, "Standard unencrypted HTTP traffic operates on TCP port 80.")
    },
    21: {
        "desc": "File Transfer Protocol (FTP): File transfer mechanisms, ports 20/21, SFTP, and client usage.",
        "objectives": ["Understand FTP control and data channels.", "Identify plain-text vulnerabilities in legacy FTP.", "Compare FTP with secure alternatives like SFTP."],
        "q1": ("Which default port is used for FTP command/control connection initiation?", ["Port 21", "Port 80", "Port 443", "Port 110"], 0, "FTP uses TCP port 21 for listening to command connections and port 20 for active data transfers."),
        "q2": ("Why is SFTP (SSH File Transfer Protocol) strongly preferred over traditional plain FTP?", ["SFTP encrypts passwords and file contents over SSH", "SFTP only runs on mobile phones", "SFTP does not require a hard disk", "SFTP cannot upload files"], 0, "Traditional FTP transmits credentials in clear text; SFTP encrypts authentication and payloads over SSH port 22.")
    },
    22: {
        "desc": "Domain Name System (DNS): The Internet's phonebook, hostname resolution, and hierarchy.",
        "objectives": ["Explain how DNS resolves domain names (e.g. elohim.academy) into IP addresses.", "Understand Root, TLD (.com, .org), and Authoritative nameservers.", "Identify port 53 UDP/TCP."],
        "q1": ("What is the primary role of the Domain Name System (DNS)?", ["Translating human-readable domain names into computer IP addresses", "Allocating RAM memory to software applications", "Encrypting passwords stored in browsers", "Physically splicing copper Ethernet cables"], 0, "DNS translates easy-to-remember domain names into machine-readable IP addresses like 198.51.100.4."),
        "q2": ("On which default port number does DNS typically listen for queries?", ["Port 53", "Port 80", "Port 21", "Port 25"], 0, "Standard DNS queries operate over UDP port 53 (and TCP port 53 for zone transfers/large responses).")
    },
    23: {
        "desc": "Secure Shell (SSH): Encrypted remote terminal administration, port 22, and key authentication.",
        "objectives": ["Explain encrypted command-line management over port 22.", "Contrast SSH with insecure Telnet (port 23).", "Understand public-private key authentication."],
        "q1": ("Which protocol does SSH securely replace for remote command-line terminal management?", ["Insecure Telnet (port 23)", "HTTP", "DHCP", "ARP"], 0, "SSH replaced legacy Telnet, which transmitted administrative usernames and passwords unencrypted across the wire."),
        "q2": ("What default port number is reserved for SSH encrypted server connections?", ["Port 22", "Port 8080", "Port 443", "Port 123"], 0, "SSH listens on TCP port 22 by default.")
    },
    24: {
        "desc": "Other Common Network Protocols: DHCP, ICMP, ARP, SMTP, POP3, and IMAP.",
        "objectives": ["Understand automated IP assignment via DHCP DORA.", "Explain Layer 2 MAC resolution via ARP.", "Identify email protocols (SMTP, IMAP, POP3)."],
        "q1": ("What is the primary purpose of the Dynamic Host Configuration Protocol (DHCP)?", ["Automatically assigning IP addresses, subnet masks, and gateways to clients", "Translating domain names into MAC addresses", "Compressing video streams", "Formatting physical hard drives"], 0, "DHCP automates network configuration, dynamically leasing IP addresses to connecting devices."),
        "q2": ("What protocol resolves an known IPv4 address into its corresponding physical MAC address on a LAN?", ["Address Resolution Protocol (ARP)", "FTP", "SNMP", "NTP"], 0, "ARP broadcasts queries on the local subnet to map known IP addresses to target hardware MAC addresses.")
    },
    25: {
        "desc": "Simple network analysis Part 3: Switch MAC learning table updates, VLANs, and broadcast domains.",
        "objectives": ["Observe how switches populate their CAM / MAC address tables.", "Understand broadcast frame forwarding.", "Differentiate collision domains from broadcast domains."],
        "q1": ("How does a network switch learn which MAC address is attached to which physical port?", ["By inspecting the Source MAC address of incoming frames on that port", "By querying a central cloud server", "By running a port scan on the host", "By asking the default router"], 0, "When a frame arrives, the switch examines its Source MAC address and binds it to the ingress port in its MAC table."),
        "q2": ("What does a switch do when it receives a frame addressed to a destination MAC address not in its MAC table?", ["Floods the frame out all ports except the receiving port (Unknown Unicast Flooding)", "Drops the frame immediately", "Powers down the switch", "Sends an alert to the user's phone"], 0, "The switch floods unknown unicast frames out all other ports in that broadcast domain to find the recipient.")
    },
    26: {
        "desc": "Introduction to Network Security: Threat vectors, malware, phishing, DoS/DDoS, and Man-in-the-Middle.",
        "objectives": ["Identify major cyber threats affecting enterprise networks.", "Understand Denial of Service (DoS) attacks.", "Learn basic network hardening and defense-in-depth."],
        "q1": ("What is a Distributed Denial of Service (DDoS) attack?", ["Flooding a target server with traffic from many distributed compromised systems to overwhelm it", "Stealing a physical laptop from an office", "A computer monitor failing to turn on", "Assigning an IP address via DHCP"], 0, "A DDoS attack leverages a botnet of infected computers to exhaust target bandwidth and server resources."),
        "q2": ("What type of attack involves an adversary secretly intercepting and possibly altering communication between two hosts?", ["Man-in-the-Middle (MitM) Attack", "Buffer Overflow", "Power Outage", "Port Duplex Mismatch"], 0, "In a MitM attack, the attacker positions themselves between participants to eavesdrop or modify traffic.")
    },
    27: {
        "desc": "Host Defense & Windows Firewall: Stateful packet inspection, ingress/egress filtering, and rules.",
        "objectives": ["Understand host-based vs network-based firewalls.", "Configure inbound and outbound traffic rules.", "Inspect blocked connections and port filters."],
        "q1": ("What is the primary function of a network or host firewall?", ["Monitoring and controlling incoming and outgoing network traffic based on security rules", "Speeding up CPU clock frequencies", "Creating physical RJ45 cables", "Automatically deleting old files"], 0, "Firewalls enforce access control lists, permitting authorized packets while blocking unauthorized attempts."),
        "q2": ("What is an Inbound Rule in Windows Firewall?", ["A rule controlling network traffic trying to connect into your computer from the outside", "A rule controlling which mouse you plug in", "A rule that regulates monitor brightness", "A rule that formats the hard drive"], 0, "Inbound rules inspect and filter unsolicited incoming connections reaching local listening ports.")
    },
    28: {
        "desc": "Network Synthesis & Course Review Part 4: End-to-end packet journey, security recap, and career paths.",
        "objectives": ["Trace a packet's complete journey from browser click to server response.", "Review core foundational networking competencies.", "Explore networking and cybersecurity technician careers."],
        "q1": ("When you type a URL into a browser, which protocol is queried first before any TCP connection can be established?", ["DNS (to resolve the domain name to an IP address)", "FTP", "SMTP", "SSH"], 0, "The operating system first queries DNS to obtain the server's numerical IP address before initiating the TCP handshake."),
        "q2": ("Which foundational certification validates beginner-to-associate computer networking competencies worldwide?", ["Cisco CCNA / Network+ Certification", "Commercial Pilot License", "Driver License", "Electrician Apprentice License"], 0, "Industry certifications like Cisco Certified Network Associate (CCNA) validate core networking engineering skills.")
    }
}

ts_output = """import type { VideoLesson } from '../types/video';

/**
 * Curated 28-Lecture Video Curriculum:
 * "Introduction to Networking for Cybersecurity and Network" (Zero To Mastery)
 *
 * Source: Official Elohim Academy Course Repository & Drive Media
 * Includes full synchronized transcripts, chapters, and timeline checkpoints.
 */
export const allVideoLessons: VideoLesson[] = [
"""

for v in videos:
    num = v['lectureNumber']
    info = checkpoints_db.get(num, {
        "desc": f"Comprehensive lecture on {v['title']}.",
        "objectives": ["Understand theoretical and practical networking principles.", "Analyze protocol mechanics.", "Apply troubleshooting best practices."],
        "q1": ("What is the primary topic of this lecture?", ["Networking and protocol fundamentals", "Cooking recipes", "Astronomical bodies", "Automotive maintenance"], 0, "This lecture provides foundational insights into network architectures."),
        "q2": ("Why is mastering networking foundational for cybersecurity professionals?", ["All cyber attacks and defenses operate across network protocols and interfaces", "Cybersecurity only uses calculators", "Networks have no security risks", "It is not required"], 0, "Security analysts must deeply understand network protocols to detect intrusions and defend systems.")
    })
    
    dur = v['durationSeconds']
    m1 = max(20, int(dur * 0.45))
    m2 = max(40, int(dur * 0.85))
    
    # Escape transcript for template string
    clean_transcript = v['transcript'].replace('`', "'").replace('${', '\\${')
    
    ts_output += f"""  {{
    id: '{v["id"]}',
    moduleId: {v["moduleId"]},
    lessonId: '{v["moduleId"]}-vid-{num}',
    title: 'Lecture {num}: {v["title"]}',
    description: {json.dumps(info["desc"])},
    durationSeconds: {dur},
    videoUrl: '{v["drivePreviewUrl"]}',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: '{v["drivePreviewUrl"]}',
    language: 'English',
    learningObjectives: {json.dumps(info["objectives"])},
    chapters: [
      {{ title: 'Introduction & Core Concepts', timestampSeconds: 0 }},
      {{ title: 'Detailed Technical Breakdown', timestampSeconds: {int(dur * 0.35)} }},
      {{ title: 'Practical Applications & Summary', timestampSeconds: {int(dur * 0.75)} }}
    ],
    checkpoints: [
      {{
        id: 'chk-{num}-1',
        timestampSeconds: {m1},
        title: '{v["title"]} Concept Check',
        question: {json.dumps(info["q1"][0])},
        options: {json.dumps(info["q1"][1])},
        correctAnswer: {info["q1"][2]},
        explanation: {json.dumps(info["q1"][3])},
        points: 25
      }},
      {{
        id: 'chk-{num}-2',
        timestampSeconds: {m2},
        title: '{v["title"]} Advanced Checkpoint',
        question: {json.dumps(info["q2"][0])},
        options: {json.dumps(info["q2"][1])},
        correctAnswer: {info["q2"][2]},
        explanation: {json.dumps(info["q2"][3])},
        points: 25
      }}
    ],
    transcript: `{clean_transcript}`
  }},
"""

ts_output += """];

export function getVideoLessonById(id: string): VideoLesson | undefined {
  return allVideoLessons.find(v => v.id === id);
}

export function getVideoLessonsForModule(moduleId: number): VideoLesson[] {
  return allVideoLessons.filter(v => v.moduleId === moduleId);
}
"""

with open("src/data/videoLessonsData.ts", "w", encoding="utf-8") as f:
    f.write(ts_output)

print(f"Generated src/data/videoLessonsData.ts successfully with {len(videos)} lessons!")
