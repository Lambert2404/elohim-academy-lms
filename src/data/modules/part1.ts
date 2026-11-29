import type { Module } from '../../types/curriculum';

export const modulesPart1: Module[] = [
  {
    id: 1,
    slug: 'intro-to-networks',
    title: 'Introduction to Networks',
    category: 'Fundamentals',
    durationHours: 1.2,
    overview: 'Explore the fundamental concepts of computer networking, why interconnected systems drive modern human society, how digital information travels between hosts, and everyday networking examples in business, healthcare, and daily life.',
    objectives: [
      'Define what a computer network is and identify its fundamental purpose.',
      'Explain the critical importance of computer networks in modern society and business.',
      'Describe the basic principles of digital network communication (sender, message, channel, receiver).',
      'Identify everyday networking examples including cloud services, streaming, online banking, and smart devices.'
    ],
    lessons: [
      {
        id: '1-1',
        title: 'What is a Computer Network?',
        durationMinutes: 15,
        content: `A **computer network** is a collection of interconnected computing devices (such as personal computers, servers, smartphones, network switches, and printers) that communicate with one another using established communication protocols over physical or wireless transmission media.

The foundational purpose of any computer network is **resource and information sharing**:
- **Data Sharing**: Exchanging files, databases, web pages, and multimedia across distances.
- **Hardware Sharing**: Sharing high-end physical resources such as network printers, storage arrays (NAS/SAN), and compute clusters.
- **Application Sharing**: Centralized enterprise applications, cloud platforms, and collaborative tools.
- **Communication**: Email, instant messaging, voice over IP (VoIP), and video teleconferencing.

In early computing, computers operated as isolated "islands" of computation. Users had to physically transfer data using magnetic tapes or floppy disks ("sneakernet"). The advent of networking revolutionized productivity by allowing instant, automated data interchange globally.`,
        keyTakeaways: [
          'A network connects two or more devices to share data, hardware, and services.',
          'Networks eliminate geographic boundaries for information collaboration.',
          'Every network requires devices, media (wires or radio waves), and rules (protocols).'
        ],
        knowledgeCheck: {
          id: 'kc-1-1',
          type: 'multiple-choice',
          question: 'What is the primary fundamental objective of a computer network?',
          options: [
            'To increase the physical weight and power consumption of desktop computers',
            'To enable resource and information sharing between interconnected systems',
            'To eliminate the need for computer operating systems',
            'To permanently replace human software programmers'
          ],
          correctAnswer: 1,
          explanation: 'The primary purpose of any computer network is to enable interconnected devices to share information, services, and hardware resources efficiently.'
        }
      },
      {
        id: '1-2',
        title: 'Why Networks are Crucial Today',
        durationMinutes: 18,
        content: `Modern society is virtually entirely dependent on computer networks. Consider how networks underpin our daily infrastructure:

1. **Global Commerce & Finance**: Automated teller machines (ATMs), credit card processing networks, and real-time electronic stock exchanges require sub-second network connectivity across the globe.
2. **Healthcare Systems**: Hospitals rely on secure Local Area Networks to instantly transmit medical imaging (CT/MRI scans), electronic health records (EHR), and patient monitoring metrics directly to attending physicians.
3. **Education & Research**: Academic institutions, remote learning classrooms, digital libraries, and collaborative research databases share vast repositories of knowledge globally.
4. **Cloud Computing**: Modern enterprise software no longer lives exclusively on personal hard drives; it runs in hyperscale data centers accessible via the Internet.

Without resilient computer networks, modern supply chains, transportation systems, emergency services, and communications would instantly grind to a halt.`,
        keyTakeaways: [
          'Networks form the critical infrastructure supporting global finance, healthcare, and education.',
          'Cloud computing is made possible exclusively through high-speed, reliable networking.',
          'Network resilience and uptime are paramount to modern business operations.'
        ],
        knowledgeCheck: {
          id: 'kc-1-2',
          type: 'true-false',
          question: 'True or False: Cloud computing platforms can operate effectively without an active network connection between client devices and data centers.',
          options: ['True', 'False'],
          correctAnswer: 1,
          explanation: 'False. Cloud computing inherently relies on network connectivity for clients to access virtual machines, databases, and hosted applications residing in remote data centers.'
        }
      },
      {
        id: '1-3',
        title: 'The Basic Elements of Communication',
        durationMinutes: 20,
        content: `All communications—whether between humans speaking a language or computers transmitting binary packets—require four fundamental components:

\`\`\`
[ Message Source ] ---> [ Transmitter/Encoder ] ---> [ Transmission Medium ] ---> [ Receiver/Decoder ] ---> [ Destination ]
\`\`\`

1. **The Source (Sender)**: The device originating the data (e.g., a student's PC requesting a web page).
2. **The Destination (Receiver)**: The device intended to receive and process the data (e.g., Elohim Academy's web server).
3. **The Channel (Transmission Medium)**: The physical path that carries the signal from source to destination (e.g., copper twisted-pair cable, glass fiber optic strand, or radio frequency waves).
4. **Protocols (The Rules of the Road)**: Agreed-upon standards and rules governing how messages are formatted, addressed, transmitted, error-checked, and acknowledged.

When humans talk, if one person speaks English and the other speaks Swahili without a translator, communication fails despite a clear audio channel. Similarly, computer devices must share common **network protocols** (such as IP, TCP, and Ethernet) to understand one another.`,
        keyTakeaways: [
          'Every communication event requires a sender, receiver, medium, and shared protocol.',
          'Protocols dictate message format, timing, flow control, and error detection.',
          'Without shared protocol standards, interconnected hardware cannot interpret transmitted signals.'
        ],
        diagram: {
          type: 'packet-flow',
          title: 'Communication Channel Fundamentals',
          description: 'Interactive model showing Source Encoding, Transmission Channel, and Destination Decoding.'
        }
      },
      {
        id: '1-4',
        title: 'Everyday Networking in Action',
        durationMinutes: 15,
        content: `To appreciate how networks operate, examine what happens when you perform everyday digital tasks:

- **Streaming Video**: High-definition video streams are segmented into thousands of discrete IP packets. Buffering mechanisms store incoming packets so minor network jitter does not interrupt playback.
- **Smart Home Automation**: Wi-Fi and IoT protocols (Zigbee, Matter) link smart thermostats, lighting, and security cameras to a local gateway and mobile app.
- **Online Banking**: When logging in, Transport Layer Security (TLS/HTTPS) establishes an encrypted session over the public Internet, ensuring that account credentials cannot be intercepted by eavesdroppers.

Every interaction relies on the seamless cooperation of end devices, intermediate network hardware, and layered network protocols working in milliseconds.`,
        keyTakeaways: [
          'Everyday online activities rely on segmenting large streams into small packets.',
          'Security encryption protects sensitive data traversing public transmission channels.',
          'Intermediate networking devices direct your traffic seamlessly across thousands of miles.'
        ]
      }
    ],
    summary: [
      'A computer network connects devices to share resources, hardware, and information.',
      'Modern infrastructure (banking, healthcare, government, cloud services) relies completely on networks.',
      'Communication always involves a Source, Destination, Transmission Medium, and Protocols.',
      'Protocols are the standardized rules that enable heterogeneous devices from different manufacturers to communicate.'
    ],
    quiz: {
      passingScore: 75,
      questions: [
        {
          id: 'q1-1',
          type: 'multiple-choice',
          question: 'Which of the following is considered an End Device in a network?',
          options: [
            'A network patch cable',
            'A desktop workstation computer',
            'An Ethernet switch',
            'A core fiber router'
          ],
          correctAnswer: 1,
          explanation: 'Desktop workstations, laptops, smartphones, and servers are End Devices (hosts) because they are either the source or final destination of data.'
        },
        {
          id: 'q1-2',
          type: 'multiple-choice',
          question: 'What role do protocols play in computer networking?',
          options: [
            'They physically connect copper wires to RJ-45 jacks',
            'They determine the retail price of network interface cards',
            'They define the standard rules and formats for formatting and transmitting data',
            'They cool down data center server racks'
          ],
          correctAnswer: 2,
          explanation: 'Protocols are the agreed-upon standards that define how messages are encoded, formatted, transmitted, and interpreted by devices.'
        },
        {
          id: 'q1-3',
          type: 'true-false',
          question: 'True or False: Without a shared common protocol, two connected computers can successfully exchange meaningful information.',
          options: ['True', 'False'],
          correctAnswer: 1,
          explanation: 'False. Even if physically connected, devices cannot communicate meaningfully without shared protocols to interpret the electrical or optical signals.'
        },
        {
          id: 'q1-4',
          type: 'scenario',
          question: 'A hospital nurse attempts to access an electronic health record stored on a central server, but the computer displays "Server Not Found". Which component of communication could be failing?',
          options: [
            'Only the nurse\'s computer monitor',
            'The transmission channel or intermediate network devices connecting the PC to the server',
            'The hospital building architectural layout',
            'The server\'s cooling fan'
          ],
          correctAnswer: 1,
          explanation: 'A "Server Not Found" error indicates a failure in network connectivity, intermediate routing/switching devices, or service resolution along the communication channel.'
        }
      ]
    },
    associatedLabId: 1
  },
  {
    id: 2,
    slug: 'network-components',
    title: 'Network Components',
    category: 'Fundamentals',
    durationHours: 1.3,
    overview: 'Learn to distinguish between End Devices (hosts) and Intermediary Network Devices. Examine the specific roles, internal functions, and hardware interfaces of Routers, Switches, Wireless Access Points, Servers, and Network Interface Cards (NICs).',
    objectives: [
      'Differentiate between end devices and intermediary network devices.',
      'Explain the purpose and function of an Ethernet Switch in a Local Area Network.',
      'Explain the role of a Router in connecting disparate networks and forwarding packets.',
      'Describe the operation of Wireless Access Points and Network Interface Cards (NICs).'
    ],
    lessons: [
      {
        id: '2-1',
        title: 'End Devices vs. Intermediary Devices',
        durationMinutes: 18,
        content: `In computer networking, physical hardware is divided into two broad categories:

### 1. End Devices (Hosts)
An **end device** is either the source or the destination of data traveling across a network. Every end device on an IP network has a unique network address (such as an IPv4 address). Examples include:
- Desktop PCs and workstations
- Laptops and tablets
- Smartphones and smart TVs
- Network printers and VoIP phones
- Enterprise database and web servers
- IoT sensors and security surveillance cameras

### 2. Intermediary Network Devices
**Intermediary devices** connect individual end devices to the network and can connect multiple individual networks together to form an internetwork. They provide connectivity and work behind the scenes to ensure that data flows seamlessly across the network:
- **Switches**: Connect multiple end devices together within the same local network.
- **Routers**: Direct traffic between different networks (such as your home LAN and the Internet).
- **Wireless Access Points (APs)**: Broadcast wireless radio signals so Wi-Fi devices can join a wired network.
- **Firewalls**: Inspect and filter inbound and outbound traffic to block malicious activity.`,
        keyTakeaways: [
          'End devices originate or terminate network traffic.',
          'Intermediary devices regenerate signals, maintain pathway information, and forward traffic.',
          'Both categories work collaboratively to facilitate end-to-end communication.'
        ],
        knowledgeCheck: {
          id: 'kc-2-1',
          type: 'multiple-choice',
          question: 'Which of the following devices is classified as an intermediary network device?',
          options: [
            'A network printer',
            'An Ethernet switch',
            'A medical imaging laptop',
            'A smart smartphone'
          ],
          correctAnswer: 1,
          explanation: 'An Ethernet switch is an intermediary device that forwards frames between connected host devices within a LAN.'
        }
      },
      {
        id: '2-2',
        title: 'Switches and Routers: Core Differences',
        durationMinutes: 22,
        content: `Beginners frequently confuse **Switches** and **Routers**. While both forward data, their fundamental roles in the network architecture are vastly different:

| Feature | Ethernet Switch | Network Router |
| :--- | :--- | :--- |
| **Primary Domain** | Inside a single Local Area Network (LAN) | Between two or more different networks (WAN/LAN) |
| **OSI Layer** | Operates primarily at **Layer 2** (Data Link) | Operates primarily at **Layer 3** (Network) |
| **Addressing Used** | Physical **MAC Addresses** (48-bit hexadecimal) | Logical **IP Addresses** (IPv4 / IPv6) |
| **Forwarding Table** | **MAC Address Table** (CAM Table) | **Routing Table** |
| **Analogy** | Internal office mail delivery within the same building | The International Postal Service moving mail between cities |

### How a Switch Works
When a computer sends a frame to a switch, the switch inspects the destination MAC address. It looks up that MAC address in its internal **MAC Address Table** and forwards the frame out *only* the specific port connected to the recipient.

### How a Router Works
A router possesses multiple physical or logical interfaces, each connected to a *different* network subnet. When a packet arrives, the router inspects the destination IP address, checks its **Routing Table**, and chooses the optimal next-hop pathway across networks.`,
        keyTakeaways: [
          'Switches forward Layer 2 frames within the same local network using MAC addresses.',
          'Routers route Layer 3 packets across different networks using IP addresses.',
          'A switch creates a local network; a router connects multiple networks together.'
        ],
        diagram: {
          type: 'topology',
          title: 'Switch vs. Router Architecture',
          description: 'Visual layout showing PCs connected to a central Switch (LAN) and a Router connecting the LAN to the WAN/Internet.'
        }
      },
      {
        id: '2-3',
        title: 'Wireless Access Points & Network Interfaces',
        durationMinutes: 20,
        content: `### Wireless Access Points (AP)
A standalone **Wireless Access Point (AP)** extends a wired Ethernet network into the radio spectrum. It connects to an Ethernet switch via a cable and broadcasts an 802.11 Wi-Fi signal. 
*Note on Home Routers*: The box in your home commonly called a "Wi-Fi Router" is actually an all-in-one integrated appliance combining three separate components into a single chassis:
1. A Router (to route between home LAN and ISP)
2. A 4-port Ethernet Switch (to cable wired PCs)
3. A Wireless Access Point (to broadcast the Wi-Fi signal)

### Network Interface Cards (NIC)
A **Network Interface Card (NIC)** is the hardware component (integrated into motherboards or as an expansion card) that physically connects a host device to the network medium. 
- **Wired NIC**: Contains an RJ-45 port for copper Ethernet cables or an SFP port for fiber optics.
- **Wireless NIC (WLAN)**: Contains internal or external antennas to transmit and receive radio frequencies.
- Every NIC is assigned a permanent, globally unique hardware identifier by its manufacturer known as a **MAC (Media Access Control) Address**.`,
        keyTakeaways: [
          'A Wireless Access Point bridges wireless 802.11 radio frames onto a wired 802.3 Ethernet cable.',
          'Home Wi-Fi routers combine a router, switch, and AP into one box.',
          'A NIC physically translates computer data into electrical, optical, or radio signals.'
        ]
      }
    ],
    summary: [
      'End devices (hosts) are the ultimate source and destination of network data.',
      'Intermediary devices (switches, routers, APs, firewalls) direct and manage traffic flow.',
      'Switches operate at Layer 2 using MAC addresses to connect devices in a LAN.',
      'Routers operate at Layer 3 using IP addresses to route data between disparate networks.',
      'NICs provide physical connectivity and possess permanent MAC addresses.'
    ],
    quiz: {
      passingScore: 75,
      questions: [
        {
          id: 'q2-1',
          type: 'multiple-choice',
          question: 'What addressing scheme does an Ethernet switch examine to forward frames between local computers?',
          options: [
            'IPv4 addresses',
            'MAC (Media Access Control) addresses',
            'Domain names (URLs)',
            'TCP port numbers'
          ],
          correctAnswer: 1,
          explanation: 'Standard Layer 2 Ethernet switches examine the destination MAC address in the frame header to determine which switch port to forward the frame to.'
        },
        {
          id: 'q2-2',
          type: 'multiple-choice',
          question: 'What device is required to transmit data from your home local network across to an external web server on the Internet?',
          options: [
            'A wireless mouse receiver',
            'A passive patch panel',
            'A router',
            'An unmanaged USB hub'
          ],
          correctAnswer: 2,
          explanation: 'A router is necessary to route packets between different subnets and networks, such as connecting your private LAN to the public Internet.'
        },
        {
          id: 'q2-3',
          type: 'multiple-choice',
          question: 'A modern residential "Wi-Fi Router" typically integrates which three hardware components into one physical enclosure?',
          options: [
            'A monitor, keyboard, and printer',
            'A router, an Ethernet switch, and a wireless access point',
            'A web server, an optic fiber splicer, and a satellite dish',
            'A firewall, a hard drive shredder, and a modem'
          ],
          correctAnswer: 1,
          explanation: 'Consumer home wireless routers combine a router (for gateway routing), a multi-port Ethernet switch (for wired jacks), and a wireless AP (for Wi-Fi).'
        }
      ]
    },
    associatedLabId: 1
  },
  {
    id: 3,
    slug: 'network-types-topologies',
    title: 'Network Types and Topologies',
    category: 'Architecture',
    durationHours: 1.3,
    overview: 'Examine the geographical classifications of networks (LAN, WAN, MAN, WLAN, and the global Internet). Understand physical versus logical network topologies, and master the characteristics of Star, Bus, Ring, and Mesh topologies.',
    objectives: [
      'Distinguish between Local Area Networks (LANs) and Wide Area Networks (WANs).',
      'Explain the relationship between local private networks, service providers, and the Internet.',
      'Contrast physical network topologies with logical network topologies.',
      'Evaluate the strengths, limitations, and redundancy of Star, Bus, Ring, and Mesh topologies.'
    ],
    lessons: [
      {
        id: '3-1',
        title: 'Geographic Scope: LAN vs. WAN',
        durationMinutes: 18,
        content: `Networks are classified by their geographic size, ownership, and administrative control:

### Local Area Network (LAN)
A **LAN** encompasses a small, geographically limited area such as a single home, an office suite, a school building, or a university campus.
- **Ownership**: Typically owned, installed, and managed by a single organization or individual.
- **Speed**: Very high transmission speeds (typically 1 Gbps, 2.5 Gbps, 10 Gbps).
- **Media**: Primarily copper twisted-pair (Cat6) cabling and Wi-Fi.

### Wide Area Network (WAN)
A **WAN** spans large geographic distances—interconnecting cities, states, countries, or entire continents.
- **Ownership**: WAN links are typically leased from telecommunications service providers (such as ISPs and telcos).
- **Speed**: Speeds vary depending on leased infrastructure (e.g., fiber undersea cables, satellite links, MPLS circuits).

### The Internet
The **Internet** is not a single giant network owned by one entity; it is a global "network of networks." Millions of private, public, academic, and government LANs interconnect through standardized routing protocols (such as BGP) over service provider backbones.`,
        keyTakeaways: [
          'LANs cover small geographic areas with high speed and single administrative control.',
          'WANs span broad distances using service provider infrastructure.',
          'The Internet is an interconnected worldwide mesh of thousands of autonomous networks.'
        ],
        knowledgeCheck: {
          id: 'kc-3-1',
          type: 'multiple-choice',
          question: 'Which of the following is an example of a Local Area Network (LAN)?',
          options: [
            'An undersea fiber cable connecting North America and Europe',
            'The interconnected computer lab inside Elohim Academy',
            'A national cellular telecommunications data network',
            'The global public Internet'
          ],
          correctAnswer: 1,
          explanation: 'A computer lab inside an academic building is a classic Local Area Network (LAN) because it is geographically confined and under single administration.'
        }
      },
      {
        id: '3-2',
        title: 'Physical vs. Logical Topologies',
        durationMinutes: 20,
        content: `Network architecture is described using two distinct topological perspectives:

\`\`\`
PHYSICAL TOPOLOGY: How cables and hardware are physically placed in a building.
LOGICAL TOPOLOGY: How data signals actually travel between devices across the media.
\`\`\`

- **Physical Topology**: Illustrates physical location of devices, rack installations, cable runs, room numbers, and patch panels.
- **Logical Topology**: Illustrates device names, IP addressing schemes, subnet boundaries, and data flow paths regardless of physical room layout.

A network might have a **physical star** topology (all cables run to a central patch panel in a wiring closet) while operating as a **logical bus** or point-to-point network under the hood.`,
        keyTakeaways: [
          'Physical topology maps physical hardware locations and cabling pathways.',
          'Logical topology diagrams IP addressing, naming, and data flow pathways.',
          'Both diagrams are essential for network documentation and troubleshooting.'
        ]
      },
      {
        id: '3-3',
        title: 'Star, Bus, Ring, and Mesh Topologies',
        durationMinutes: 24,
        content: `The arrangement of interconnected nodes defines the network topology:

### 1. Star Topology (Modern Standard)
In a **Star Topology**, every host device connects directly to a central intermediary device (an Ethernet switch).
- **Advantage**: If one cable or PC fails, only that single host is disconnected. The rest of the network continues uninterrupted. Easy to expand and troubleshoot.
- **Limitation**: The central switch represents a single point of failure. If the central switch dies, the whole LAN goes down.

### 2. Bus Topology (Legacy)
In a legacy **Bus Topology**, all devices attach along a single shared linear backbone cable terminated with resistors at both ends.
- **Limitation**: If the main cable is severed or a terminator is damaged, reflection causes the entire network to fail. High collision rates.

### 3. Ring Topology (Legacy/Specialized)
Hosts connect in a circular loop where data travels unidirectionally (e.g., Token Ring, FDDI).
- **Limitation**: A break in the ring collapses communication unless a dual counter-rotating ring is deployed.

### 4. Mesh Topology (Full and Partial)
In a **Full Mesh Topology**, every single device connects directly to every other device via dedicated links.
- **Formula**: For $n$ devices, links required = $\\frac{n(n-1)}{2}$.
- **Advantage**: Unmatched fault tolerance and high redundancy. If any link breaks, alternate routes exist.
- **Limitation**: Extremely expensive and complex to cable. Primarily reserved for core WAN backbones and critical data centers.`,
        keyTakeaways: [
          'Star topology is the universal standard for modern local area networks.',
          'Bus and Ring topologies are legacy architectures prone to single-point total network failures.',
          'Mesh topologies provide maximum redundancy and fault tolerance at higher cost.'
        ],
        diagram: {
          type: 'topology',
          title: 'Comparison of Topologies',
          description: 'Interactive visual comparing Star, Bus, Ring, and Mesh configurations.'
        }
      }
    ],
    summary: [
      'LANs cover localized areas with high speeds; WANs connect multiple LANs over wide regions.',
      'The Internet is an interconnected global network of networks.',
      'Physical topology shows cable routes; logical topology shows IP addresses and data paths.',
      'Star topology is the dominant LAN architecture due to isolation of cable faults.',
      'Mesh topologies offer maximum redundancy for mission-critical WAN and core networks.'
    ],
    quiz: {
      passingScore: 75,
      questions: [
        {
          id: 'q3-1',
          type: 'multiple-choice',
          question: 'In a standard modern Star topology LAN, what happens if an Ethernet cable connecting PC1 to the central switch is accidentally cut?',
          options: [
            'All computers in the entire building immediately lose network access',
            'The switch catches fire due to impedance mismatch',
            'Only PC1 loses network connectivity; other devices continue working normally',
            'The network automatically transforms into a Ring topology'
          ],
          correctAnswer: 2,
          explanation: 'In a Star topology, each host has an isolated dedicated connection to the central switch. A cable cut affects only that individual device.'
        },
        {
          id: 'q3-2',
          type: 'multiple-choice',
          question: 'How many dedicated physical links are required to build a Full Mesh network topology connecting 5 core routers?',
          options: ['5 links', '10 links', '15 links', '20 links'],
          correctAnswer: 1,
          explanation: 'Using the mesh formula n(n - 1) / 2: for n = 5, 5 * (5 - 1) / 2 = 5 * 4 / 2 = 10 physical links.'
        },
        {
          id: 'q3-3',
          type: 'true-false',
          question: 'True or False: A network logical topology diagram displays the exact physical room numbers and wall conduit locations of network cables.',
          options: ['True', 'False'],
          correctAnswer: 1,
          explanation: 'False. Physical topology diagrams show physical locations and cable runs; logical topology diagrams show IP addressing, device names, and data flow schemes.'
        }
      ]
    },
    associatedLabId: 2
  },
  {
    id: 4,
    slug: 'network-media-connections',
    title: 'Network Media and Connections',
    category: 'Architecture',
    durationHours: 1.3,
    overview: 'Master the physical Layer 1 media used to transport bits: Unshielded Twisted-Pair (UTP) copper cables, Fiber Optic cables (Single-mode vs Multimode), and Wireless Radio Frequencies. Learn pinouts (T568A vs T568B), RJ45 connectors, and media selection criteria.',
    objectives: [
      'Compare the characteristics of copper, fiber-optic, and wireless transmission media.',
      'Identify the components and color-code wiring standards of Twisted-Pair cabling (T568A / T568B).',
      'Explain the difference between Single-Mode Fiber (SMF) and Multimode Fiber (MMF).',
      'Select the appropriate physical network media based on distance, bandwidth, and interference requirements.'
    ],
    lessons: [
      {
        id: '4-1',
        title: 'Copper Cabling: UTP and STP',
        durationMinutes: 20,
        content: `Copper cabling is the most common physical medium used in modern LANs because it is inexpensive, flexible, and easy to terminate.

### Unshielded Twisted-Pair (UTP)
UTP consists of four pairs of color-coded copper wires twisted together inside a flexible plastic jacket.
- **Why are wires twisted?** Twisting wires helps cancel out **Electromagnetic Interference (EMI)**, Radio Frequency Interference (RFI), and **Crosstalk** (signal bleeding between adjacent wire pairs).
- **Maximum Distance**: The strict standard maximum length for a horizontal copper Ethernet cable run is **100 meters (328 feet)**. Beyond 100 meters, signal attenuation leads to data corruption.

### Cable Categories (Cat Ratings)
- **Cat5e**: Rated up to 1 Gbps at 100 MHz (legacy baseline).
- **Cat6**: Rated up to 10 Gbps for runs up to 55m (or 1 Gbps at 100m) with tighter twists and internal spline.
- **Cat6a**: Rated up to 10 Gbps at full 100-meter distances with enhanced shielding.`,
        keyTakeaways: [
          'Twisting copper wire pairs cancels out electromagnetic interference and crosstalk.',
          'The maximum certified distance for horizontal UTP Ethernet runs is 100 meters.',
          'Cat6 and Cat6a provide gigabit and 10-gigabit speeds for modern office deployments.'
        ],
        knowledgeCheck: {
          id: 'kc-4-1',
          type: 'multiple-choice',
          question: 'What is the maximum certified operational distance for a standard Category 6 UTP Ethernet cable run without a repeater?',
          options: ['10 meters', '50 meters', '100 meters (328 feet)', '500 meters'],
          correctAnswer: 2,
          explanation: 'Standard Ethernet specifications limit horizontal twisted-pair copper cable runs to 100 meters (328 feet) before signal attenuation requires regeneration.'
        }
      },
      {
        id: '4-2',
        title: 'RJ-45 Connectors & Wiring Standards (T568A / T568B)',
        durationMinutes: 22,
        content: `Copper cables terminate with an **RJ-45 (Registered Jack 45)** 8-pin modular connector. 

The Telecommunications Industry Association (TIA/EIA) standardizes two color-coding wire arrangements:

\`\`\`
Pin | T568A Wire Color    | T568B Wire Color (Industry Standard)
----+---------------------+-------------------------------------
 1  | White / Green       | White / Orange
 2  | Green               | Orange
 3  | White / Orange      | White / Green
 4  | Blue                | Blue
 5  | White / Blue        | White / Blue
 6  | Orange              | Green
 7  | White / Brown       | White / Brown
 8  | Brown               | Brown
\`\`\`

### Cable Types: Straight-Through vs. Crossover
- **Straight-Through Cable**: Both ends terminated with the **same** standard (e.g., T568B on both ends). Used to connect disparate devices (e.g., PC to Switch, Switch to Router).
- **Crossover Cable**: One end is T568A and the other is T568B (swapping transmit and receive pairs). Historically used to connect like-devices directly (e.g., PC to PC, Switch to Switch).
*Note*: Modern network interfaces feature **Auto-MDIX**, which automatically detects and adjusts transmit/receive pins electronically, allowing straight-through cables for almost all connections today.`,
        keyTakeaways: [
          'T568B is the predominant wiring standard in commercial installations.',
          'Straight-through cables have identical wiring on both ends.',
          'Auto-MDIX allows modern NICs to electronically reconfigure transmit and receive pins.'
        ]
      },
      {
        id: '4-3',
        title: 'Fiber Optics and Wireless Media',
        durationMinutes: 22,
        content: `### Fiber Optic Cabling
Fiber optic cables transmit pulses of light through ultra-pure flexible strands of glass or plastic core.
- **Immunity to EMI**: Because fiber uses light instead of electrical currents, it is completely immune to electrical interference, lightning strikes, and electromagnetic noise.
- **Single-Mode Fiber (SMF)**: Very small core (9 microns) using laser light. Can transmit data across dozens of kilometers (up to 40+ km) without repeaters. Ideal for campus backbones and WAN circuits.
- **Multimode Fiber (MMF)**: Larger core (50 to 62.5 microns) using LED light. Suited for shorter high-bandwidth runs within data centers and enterprise buildings (up to 550 meters).

### Wireless Media (Radio Frequency)
Wireless networks transmit data using electromagnetic waves in the 2.4 GHz, 5 GHz, and 6 GHz spectrum bands.
- **Advantages**: Mobility, flexibility, and rapid deployment without pulling physical conduits.
- **Disadvantages**: Susceptible to interference from microwave ovens, concrete walls, metal structures, and signal attenuation over distance.`,
        keyTakeaways: [
          'Fiber optic cables use pulses of light and are completely immune to electrical EMI.',
          'Single-mode fiber travels long distances using lasers; multimode fiber is for building backbones.',
          'Wireless media provides user mobility but is susceptible to environmental obstacles.'
        ]
      }
    ],
    summary: [
      'UTP copper is cost-effective and standard for LANs with a 100-meter maximum length.',
      'Twisting wires cancels electromagnetic interference (EMI) and crosstalk.',
      'T568B is the standard pinout order for commercial RJ-45 cable terminations.',
      'Fiber optics transmit light through glass and are immune to electrical interference.',
      'Single-mode fiber enables long-range WAN runs; multimode fiber suits building backbones.'
    ],
    quiz: {
      passingScore: 75,
      questions: [
        {
          id: 'q4-1',
          type: 'multiple-choice',
          question: 'Why are fiber optic cables preferred over copper cables for connecting buildings across a high-voltage industrial campus?',
          options: [
            'Fiber optic cables are much cheaper to purchase and splice than copper',
            'Fiber optic cables are immune to electrical electromagnetic interference (EMI)',
            'Fiber optic cables do not require any optical transceivers',
            'Fiber optic cables can be bent at sharp 90-degree angles without breaking'
          ],
          correctAnswer: 1,
          explanation: 'Fiber optics transmit light pulses through glass, making them completely immune to electromagnetic interference generated by industrial machinery and high-voltage power lines.'
        },
        {
          id: 'q4-2',
          type: 'multiple-choice',
          question: 'Which wire pair colors are swapped between the T568A and T568B pinout standards?',
          options: [
            'Blue and Brown pairs',
            'Green and Orange pairs',
            'Only the solid Brown wire',
            'No pairs are swapped'
          ],
          correctAnswer: 1,
          explanation: 'Pins 1 & 2 and pins 3 & 6 swap between the Green pair (T568A) and Orange pair (T568B).'
        },
        {
          id: 'q4-3',
          type: 'true-false',
          question: 'True or False: Modern Network Interface Cards equipped with Auto-MDIX require a crossover cable to connect two computers directly together.',
          options: ['True', 'False'],
          correctAnswer: 1,
          explanation: 'False. Auto-MDIX automatically senses the required pin connections and switches transmit and receive lines internally, allowing standard straight-through cables to work.'
        }
      ]
    },
    associatedLabId: 3
  },
  {
    id: 5,
    slug: 'how-networks-communicate',
    title: 'How Networks Communicate',
    category: 'Protocols',
    durationHours: 1.3,
    overview: 'Unpack the mechanics of digital data transmission. Discover how raw information is segmented into packets and frames, contrast Client-Server architectures with Peer-to-Peer models, and trace a complete communication transaction from end to end.',
    objectives: [
      'Explain the process of data segmentation and multiplexing in digital communications.',
      'Differentiate between packets (Layer 3) and frames (Layer 2).',
      'Contrast Client-Server networking models with Peer-to-Peer (P2P) networking models.',
      'Trace the end-to-end communication sequence when a client requests a service from a server.'
    ],
    lessons: [
      {
        id: '5-1',
        title: 'Data Transmission: Segmentation & Multiplexing',
        durationMinutes: 18,
        content: `When you download a 1-gigabyte file or stream a 4K movie, the data is **not** sent as a single monolithic block across the network. If a 1 GB file were sent as one continuous stream, that single file would tie up the entire cable, blocking all other network users until finished!

### 1. Segmentation
Before transmission, large streams of user data are divided into smaller, manageable chunks called **segments** or **packets**.
- **Advantage 1: Efficiency**: Small packets can be interleaved on the wire with packets from other applications (web browsing, email, streaming). This is called **multiplexing**.
- **Advantage 2: Reliability**: If an electrical glitch corrupts data on the wire, the sending host only needs to retransmit the single missing 1,500-byte packet, rather than the entire 1 GB file!

### 2. Protocol Data Units (PDUs)
As data moves down through the protocol stack, each layer encapsulates the data with its own control headers:
- At Layer 4 (Transport): Called a **Segment** (TCP) or **Datagram** (UDP).
- At Layer 3 (Network): Encapsulated with IP source and destination addresses, called a **Packet**.
- At Layer 2 (Data Link): Encapsulated with MAC addresses and frame check sequence, called a **Frame**.
- At Layer 1 (Physical): Converted into electrical, optical, or radio **Bits** on the physical medium.`,
        keyTakeaways: [
          'Segmentation divides large data streams into manageable chunks for multiplexing.',
          'If an error occurs, only damaged packets are retransmitted.',
          'PDU names change at each layer: Data -> Segment -> Packet -> Frame -> Bits.'
        ],
        knowledgeCheck: {
          id: 'kc-5-1',
          type: 'multiple-choice',
          question: 'What is the correct technical term for a Protocol Data Unit (PDU) at Layer 3 (Network Layer)?',
          options: ['Frame', 'Packet', 'Segment', 'Bit'],
          correctAnswer: 1,
          explanation: 'At Layer 3 (the Network Layer), the PDU containing IP addressing headers is formally designated as a Packet.'
        }
      },
      {
        id: '5-2',
        title: 'Client-Server vs. Peer-to-Peer (P2P)',
        durationMinutes: 20,
        content: `Network applications operate under two primary architectural models:

### 1. Client-Server Architecture
In a **Client-Server model**, roles are strictly defined:
- **Server**: A high-performance computer or software service running continuously, listening for requests, and providing resources (such as web pages, files, or database queries).
- **Client**: An end-user device (like a web browser or email client) that initiates a request to the server and awaits a response.
- **Characteristics**: Centralized administration, robust centralized security and backups, high scalability, but the server represents a critical target and potential bottleneck.

### 2. Peer-to-Peer (P2P) Architecture
In a **Peer-to-Peer model**, there is no dedicated central server.
- Every connected host ("peer") can act simultaneously as both a client and a server. For instance, PC1 can request a file from PC2, while simultaneously serving a file to PC3.
- **Examples**: BitTorrent, blockchain networks, direct computer-to-computer file shares.
- **Characteristics**: Low cost, no single point of failure, but decentralized security makes access control and data backup significantly more complex.`,
        keyTakeaways: [
          'Client-server architecture features centralized resources and dedicated servers.',
          'Peer-to-peer allows devices to act simultaneously as clients and servers.',
          'Most enterprise and web services rely primarily on client-server models.'
        ]
      },
      {
        id: '5-3',
        title: 'The Complete Communication Process',
        durationMinutes: 22,
        content: `Let us trace the complete sequence when a user at PC1 types \`www.elohim.academy\` into their web browser:

1. **Application Layer Request**: The web browser generates an HTTP GET request for the homepage.
2. **DNS Resolution**: The PC first asks its configured DNS server: *"What is the IPv4 address for www.elohim.academy?"* The DNS server replies with \`198.51.100.25\`.
3. **Transport Layer (TCP)**: TCP establishes a reliable connection with the web server via the 3-Way Handshake (SYN, SYN-ACK, ACK).
4. **Network Layer (IP)**: IP creates packets addressed with Source IP: \`192.168.1.10\` and Destination IP: \`198.51.100.25\`.
5. **Data Link Layer (Ethernet)**: The packet is placed inside an Ethernet frame with the local switch or default gateway's MAC address.
6. **Physical Layer Transmission**: The NIC converts the frame into electrical or optical pulses sent onto the physical cable.
7. **Destination Reception & Decapsulation**: The web server receives the bits, strips headers layer by layer, and delivers the HTTP request to the web server daemon.
8. **HTTP Response**: The web server formats the HTML web page and transmits it back to the client!`,
        keyTakeaways: [
          'Communication involves multiple coordinated steps across applications, DNS, transport, and routing.',
          'Headers added during encapsulation are stripped during decapsulation at the destination.',
          'Client and server exchange request-response pairs to fulfill user actions.'
        ]
      }
    ],
    summary: [
      'Large data streams are broken into segments and multiplexed across shared network media.',
      'PDUs have specific names: Data (L7-5), Segment (L4), Packet (L3), Frame (L2), and Bits (L1).',
      'Client-Server networks centralize resources; Peer-to-Peer networks share roles among equal peers.',
      'End-to-end communication coordinates DNS resolution, TCP handshakes, IP routing, and framing.'
    ],
    quiz: {
      passingScore: 75,
      questions: [
        {
          id: 'q5-1',
          type: 'multiple-choice',
          question: 'What is the primary benefit of dividing large digital transmissions into small packets (segmentation)?',
          options: [
            'It forces network cables to run at colder temperatures',
            'It allows multiple conversations to share media and limits retransmission to only corrupted packets',
            'It completely eliminates the need for IP addressing',
            'It makes data invisible to network routers'
          ],
          correctAnswer: 1,
          explanation: 'Segmentation allows multiplexing (interleaving streams from different users) and ensures that if an error occurs, only the lost packet must be re-sent.'
        },
        {
          id: 'q5-2',
          type: 'multiple-choice',
          question: 'In a peer-to-peer (P2P) network, what is the role of each connected workstation?',
          options: [
            'Every workstation must be an expensive mainframe computer',
            'Devices can function simultaneously as both a client and a server',
            'Devices can only receive data and can never transmit',
            'Every workstation must connect directly to an ISP fiber backbone'
          ],
          correctAnswer: 1,
          explanation: 'In a peer-to-peer network, individual devices can simultaneously act as clients requesting resources and servers providing resources.'
        },
        {
          id: 'q5-3',
          type: 'scenario',
          question: 'A user opens a web browser and attempts to access an internal company wiki by its IP address (http://10.0.0.50). The page loads successfully. However, when typing (http://wiki.company.local), it fails. Which protocol is malfunctioning?',
          options: [
            'Ethernet Layer 2 framing',
            'DNS (Domain Name System)',
            'The physical Cat6 network cable',
            'The power supply of the client computer'
          ],
          correctAnswer: 1,
          explanation: 'Because direct connection via IP address succeeded, the physical link, IP routing, and web server are healthy. The failure to resolve the hostname indicates a DNS resolution failure.'
        }
      ]
    },
    associatedLabId: 2
  }
];
