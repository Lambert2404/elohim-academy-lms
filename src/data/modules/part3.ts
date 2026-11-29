import type { Module } from '../../types/curriculum';

export const modulesPart3: Module[] = [
  {
    id: 12,
    slug: 'understanding-wireless-networks',
    title: 'Understanding Wireless Networks',
    category: 'LAN & Wireless',
    durationHours: 1.3,
    overview: 'Learn the principles of wireless local area networks (WLAN / 802.11 Wi-Fi). Understand radio frequency bands (2.4 GHz vs 5 GHz vs 6 GHz), channels, SSIDs, wireless routers vs autonomous access points, and wireless authentication and encryption (WPA2 vs WPA3).',
    objectives: [
      'Explain the operation of IEEE 802.11 wireless local area networks.',
      'Compare wireless frequency bands: 2.4 GHz, 5 GHz, and 6 GHz.',
      'Define Service Set Identifiers (SSIDs) and wireless beacons.',
      'Explain wireless security standards including WEP, WPA2-PSK, and WPA3-SAE.'
    ],
    lessons: [
      {
        id: '12-1',
        title: 'Wi-Fi Standards & Frequency Bands',
        durationMinutes: 22,
        content: `Wireless Local Area Networks (WLANs) transmit data across the air using radio frequency (RF) signals governed by the **IEEE 802.11** family of standards:

### The Frequency Bands:
1. **2.4 GHz Band**:
   - **Characteristics**: Longer range, passes through walls and solid obstacles effectively.
   - **Limitations**: Slower speeds, heavily congested (shared with microwave ovens, Bluetooth, cordless phones). Only 3 non-overlapping channels (1, 6, and 11).
2. **5 GHz Band**:
   - **Characteristics**: Much faster speeds, dozens of non-overlapping channels.
   - **Limitations**: Shorter range, absorbed rapidly by dense walls and concrete.
3. **6 GHz Band (Wi-Fi 6E / Wi-Fi 7)**:
   - **Characteristics**: Ultra-wide channels (up to 320 MHz), negligible interference, gigabit-plus wireless throughput.

\`\`\`
Band     | Range      | Wall Penetration | Speed       | Non-Overlapping Channels
---------+------------+------------------+-------------+-------------------------
2.4 GHz  | Extended   | High             | Moderate    | 3 (Channels 1, 6, 11)
5.0 GHz  | Medium     | Moderate         | Fast        | 24+ channels
6.0 GHz  | Short      | Lower            | Blazing     | 59 new channels
\`\`\``,
        keyTakeaways: [
          '2.4 GHz provides longer range and wall penetration; 5 GHz/6 GHz provide higher speed.',
          'Channels 1, 6, and 11 are the only three non-overlapping channels in the 2.4 GHz spectrum.',
          'Dual-band and tri-band access points broadcast across multiple frequencies simultaneously.'
        ],
        knowledgeCheck: {
          id: 'kc-12-1',
          type: 'multiple-choice',
          question: 'Which set of 2.4 GHz wireless channels do not overlap with one another?',
          options: [
            'Channels 1, 2, and 3',
            'Channels 1, 6, and 11',
            'Channels 5, 6, and 7',
            'Channels 10, 11, and 12'
          ],
          correctAnswer: 1,
          explanation: 'In the 2.4 GHz spectrum, only channels 1, 6, and 11 have sufficient channel spacing (25 MHz) to operate adjacent to each other without co-channel interference.'
        }
      },
      {
        id: '12-2',
        title: 'SSIDs, Beacons, and Association',
        durationMinutes: 20,
        content: `### Service Set Identifier (SSID)
The **SSID** is the human-readable technical name of a wireless network (e.g., \`ElohimAcademy-Guest\`). It can be up to 32 alphanumeric characters long.

### How Wireless Devices Connect:
1. **Beacon Frames**: Access Points periodically broadcast management frames called **Beacons** containing the SSID, supported data rates, and security requirements.
2. **Probing**: Alternatively, client devices can actively transmit **Probe Requests** searching for specific SSIDs.
3. **Authentication**: The client and AP verify security credentials (such as a shared WPA2 password).
4. **Association**: The AP grants an association ID, binding the client's wireless MAC address to the AP's radio port, allowing Ethernet frames to flow.`,
        keyTakeaways: [
          'An SSID is the unique name identifying a wireless network.',
          'Access Points announce their presence by broadcasting beacon frames.',
          'Association registers the client with the access point for data transmission.'
        ]
      },
      {
        id: '12-3',
        title: 'Wireless Security: WEP to WPA3',
        durationMinutes: 22,
        content: `Because radio waves travel through walls and outdoors, anyone with a Wi-Fi antenna can capture unencrypted packets. Strong wireless encryption is essential:

- **WEP (Wired Equivalent Privacy)**: *Severely compromised and obsolete*. Can be cracked in seconds using free tools. Never use WEP.
- **WPA (Wi-Fi Protected Access)**: Temporary fix for WEP using TKIP encryption; now deprecated.
- **WPA2 (WPA2-Personal / AES)**: Introduced in 2004 using military-grade **AES (Advanced Encryption Standard)**. Remains the baseline standard across the industry today using a Pre-Shared Key (PSK).
- **WPA3 (Simultaneous Authentication of Equals / SAE)**: The newest standard. Eliminates offline dictionary attacks, provides forward secrecy, and protects public open networks with individualized encryption.`,
        keyTakeaways: [
          'WEP is completely insecure and should never be used on any modern network.',
          'WPA2 with AES encryption is the global industry baseline for secure Wi-Fi.',
          'WPA3 provides advanced protection against password guessing and offline dictionary attacks.'
        ]
      }
    ],
    summary: [
      '802.11 Wi-Fi networks operate primarily in the 2.4 GHz, 5 GHz, and 6 GHz spectrum bands.',
      'The 2.4 GHz band provides greater physical range but only 3 non-overlapping channels (1, 6, 11).',
      'The SSID is the network identifier announced via AP beacon frames.',
      'WPA2-AES and WPA3 provide strong cryptographic security against wireless eavesdropping.'
    ],
    quiz: {
      passingScore: 75,
      questions: [
        {
          id: 'q12-1',
          type: 'multiple-choice',
          question: 'Which encryption standard provides strong, modern security for WPA2 wireless networks?',
          options: ['AES (Advanced Encryption Standard)', 'WEP', 'DES', 'MD5'],
          correctAnswer: 0,
          explanation: 'WPA2 mandates AES (Advanced Encryption Standard) encryption, providing strong cryptographic security.'
        },
        {
          id: 'q12-2',
          type: 'multiple-choice',
          question: 'What is the primary advantage of the 5 GHz Wi-Fi frequency band over the 2.4 GHz frequency band?',
          options: [
            '5 GHz can pass through concrete walls much farther than 2.4 GHz',
            '5 GHz provides significantly higher data throughput and dozens of non-overlapping channels',
            '5 GHz cables do not require RJ-45 connectors',
            '5 GHz uses less battery power on cell phones'
          ],
          correctAnswer: 1,
          explanation: 'The 5 GHz band offers much wider channel bandwidth and more non-overlapping channels, enabling faster data speeds with reduced RF interference.'
        },
        {
          id: 'q12-3',
          type: 'true-false',
          question: 'True or False: Disabling SSID broadcast (hiding the network name) provides 100% complete security against experienced network attackers.',
          options: ['True', 'False'],
          correctAnswer: 1,
          explanation: 'False. Hiding an SSID is "security through obscurity." Attackers can easily discover hidden SSIDs by inspecting association frames transmitted during client connections.'
        }
      ]
    },
    associatedLabId: 10
  },
  {
    id: 13,
    slug: 'building-a-simple-lan',
    title: 'Building a Simple LAN',
    category: 'LAN & Wireless',
    durationHours: 1.4,
    overview: 'Put theory into practice by designing and assembling a functional Local Area Network. Connect hosts to a central switch, plan an IPv4 subnet, configure static addresses, and verify Layer 1 to Layer 3 connectivity.',
    objectives: [
      'Design a functional Local Area Network using a star topology.',
      'Select and connect appropriate copper cabling between hosts and switches.',
      'Assign consistent, non-conflicting IPv4 addresses within a designated subnet.',
      'Verify end-to-end local network communication using command-line diagnostic tools.'
    ],
    lessons: [
      {
        id: '13-1',
        title: 'Designing a LAN: Star Topology',
        durationMinutes: 20,
        content: `When building a LAN for an office, school lab, or home, follow structured engineering principles:

1. **Identify Required Endpoints**: Count the number of workstations, servers, network printers, and access points needed.
2. **Switch Capacity**: Select a switch with sufficient port density (e.g., 8-port, 24-port, 48-port) plus 20% room for future growth.
3. **Subnet Planning**: Choose an RFC 1918 private range (such as \`192.168.1.0/24\`).
   - Reserve \`.1\` for the Default Gateway (Router).
   - Reserve \`.2\` to \`.20\` for static infrastructure (Servers, Printers, Switches).
   - Reserve \`.21\` to \`.254\` for client workstations (PC1, PC2, Laptops).`,
        keyTakeaways: [
          'Proper LAN planning reserves static IP ranges for servers and gateways.',
          'Always account for future expansion when selecting switch port density.',
          'Centralized star topologies simplify cabling and troubleshooting.'
        ]
      },
      {
        id: '13-2',
        title: 'Physical Assembly & Port Verification',
        durationMinutes: 22,
        content: `### Connecting Hardware:
- Run Category 6 straight-through patch cables from each computer's NIC into an available switch port (e.g., FastEthernet 0/1, Fa0/2, Fa0/3).
- **Observe Link Lights (LEDs)**:
  - **Solid Green / Amber**: Physical Layer 1 link established! The NIC and switch port have synchronized clock frequencies.
  - **Flashing Green**: Active Layer 2 frame traffic is transmitting and receiving.
  - **No Light (Dark)**: Layer 1 failure! Check for damaged cable, unplugged RJ-45 jack, disabled NIC, or powered-off switch.`,
        keyTakeaways: [
          'Link status LEDs provide immediate physical Layer 1 verification.',
          'A solid link LED confirms electrical synchronization between interfaces.',
          'A dark LED indicates physical disconnected media or powered-off hardware.'
        ]
      },
      {
        id: '13-3',
        title: 'Verifying with Ping and IPConfig',
        durationMinutes: 22,
        content: `Once cables and static IP addresses are configured, use the terminal to verify operational health:

\`\`\`
C:\\> ipconfig
Ethernet adapter Ethernet0:
   IPv4 Address. . . . . . . . . . . : 192.168.1.10
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 192.168.1.1

C:\\> ping 192.168.1.20
Pinging 192.168.1.20 with 32 bytes of data:
Reply from 192.168.1.20: bytes=32 time=1ms TTL=64
Reply from 192.168.1.20: bytes=32 time=1ms TTL=64
\`\`\`

If ping succeeds with \`0% loss\`, Layer 1 (cable), Layer 2 (Ethernet MAC and Switch forwarding), and Layer 3 (IPv4 addressing) are verified and fully operational!`,
        keyTakeaways: [
          'Use ipconfig to verify that the host adapter has accepted its assigned IP settings.',
          'Use ping to test bidirectional Layer 3 reachability to neighbor hosts.',
          'A successful ping confirms health across Layers 1, 2, and 3 simultaneously.'
        ]
      }
    ],
    summary: [
      'LAN design uses star topologies with reserved IP addressing blocks.',
      'Physical link LEDs provide immediate confirmation of Layer 1 electrical connectivity.',
      'ipconfig verifies host adapter configurations on Windows hosts.',
      'Ping validates end-to-end communication across the local switch.'
    ],
    quiz: {
      passingScore: 75,
      questions: [
        {
          id: 'q13-1',
          type: 'multiple-choice',
          question: 'What does a solid green link LED on an Ethernet switch port indicate?',
          options: [
            'The computer has successfully browsed the Internet',
            'A physical Layer 1 connection is established with the connected device',
            'The computer is infected with malware',
            'The switch is currently rebooting'
          ],
          correctAnswer: 1,
          explanation: 'A solid link light indicates that physical Layer 1 link status is up and electrical synchronization is established between the two ports.'
        },
        {
          id: 'q13-2',
          type: 'scenario',
          question: 'You configure PC1 with IP 192.168.1.10/24 and PC2 with IP 192.168.1.20/24. Both are connected to the same switch. Pinging PC2 from PC1 results in "Request timed out". PC1\'s link light is green, but PC2\'s link light is completely dark. What is the problem?',
          options: [
            'PC1 has an incorrect DNS server',
            'PC2 has a physical Layer 1 disconnection (unplugged cable or powered off)',
            'The router default gateway is offline',
            'The subnet mask is too long'
          ],
          correctAnswer: 1,
          explanation: 'A dark link LED on PC2 indicates a physical Layer 1 failure (unplugged cable, damaged port, or PC2 is turned off).'
        }
      ]
    },
    associatedLabId: 8
  },
  {
    id: 14,
    slug: 'configuring-wireless-router',
    title: 'Configuring a Wireless Router',
    category: 'LAN & Wireless',
    durationHours: 1.3,
    overview: 'Step into the shoes of a network technician configuring a SOHO (Small Office / Home Office) Wireless Router. Master Internet/WAN configuration, LAN IP addressing, DHCP pool ranges, SSID broadcast, and WPA2/WPA3 security keys.',
    objectives: [
      'Distinguish between the WAN (Internet) port and LAN ports on a wireless router.',
      'Configure the internal LAN IP address and DHCP server pool on a wireless router.',
      'Set up wireless network parameters including SSID and channel selection.',
      'Implement WPA2-Personal / WPA3 security encryption with a robust passphrase.'
    ],
    lessons: [
      {
        id: '14-1',
        title: 'WAN (Internet) vs. LAN Ports',
        durationMinutes: 20,
        content: `Examine the back panel of any consumer or small office wireless router:
- **WAN / Internet Port (Usually Yellow or Blue)**: Single RJ-45 jack connected to your ISP modem or fiber optical network terminal (ONT). It receives a public or ISP-assigned IP address.
- **LAN Ports (Typically 4 jacks numbered 1-4)**: Internal switch ports connected to your wired local computers, switches, and printers.

The wireless router acts as the **boundary device** between the untrusted outside Internet (WAN) and your trusted internal home/office network (LAN). It runs **Network Address Translation (NAT)** and an internal firewall to protect internal hosts.`,
        keyTakeaways: [
          'The WAN port connects to the external ISP modem; LAN ports connect internal devices.',
          'The wireless router acts as the default gateway and NAT boundary for the LAN.',
          'Internal devices share a private subnet isolated from the outside Internet.'
        ]
      },
      {
        id: '14-2',
        title: 'LAN IP and DHCP Pool Configuration',
        durationMinutes: 22,
        content: `When logging into the router's web management interface (e.g., \`http://192.168.1.1\`):

1. **Router LAN IP Address**: This becomes the **Default Gateway** for all internal devices (e.g., \`192.168.1.1 / 255.255.255.0\`).
2. **DHCP Server Settings**:
   - **DHCP Server**: Enabled
   - **Start IP Address**: \`192.168.1.100\`
   - **End IP Address**: \`192.168.1.200\`
   - **Maximum Users**: 101
   - **Lease Time**: 1440 minutes (24 hours)
   - **DNS Server**: Provided by ISP or public DNS (e.g., \`1.1.1.1\`, \`8.8.8.8\`).

Any smartphone, laptop, or tablet connecting wirelessly or via Ethernet will automatically be leased an IP within the \`.100\` to \`.200\` range!`,
        keyTakeaways: [
          'The router LAN IP serves as the default gateway for all connected clients.',
          'The DHCP pool defines the start and end IP range leased to clients.',
          'Static IPs for servers or printers should be assigned outside the dynamic DHCP pool.'
        ]
      },
      {
        id: '14-3',
        title: 'Securing the Wireless Network',
        durationMinutes: 20,
        content: `Configuring wireless security parameters:
- **Network Name (SSID)**: Change from factory default (e.g., change \`NETGEAR_5G\` to \`ElohimAcademy-Office\`).
- **Security Mode**: Select **WPA2-Personal (AES)** or **WPA3-Personal**. Avoid "WEP" or "WPA-TKIP".
- **Pre-Shared Key (Passphrase)**: Create a strong password (minimum 12-16 characters mixing letters, numbers, and symbols).
- **Admin Password**: Crucially, change the router's web administration password from the factory default (\`admin / admin\`)! Failing to change the admin password allows anyone on your Wi-Fi to take over the router.`,
        keyTakeaways: [
          'Change default SSIDs to prevent attackers from identifying hardware models.',
          'Always use WPA2-AES or WPA3 with a strong passphrase.',
          'Never leave the default administrative login credentials on any router.'
        ]
      }
    ],
    summary: [
      'The WAN port connects to the ISP; LAN ports connect local devices.',
      'The router LAN IP serves as the default gateway for internal hosts.',
      'The DHCP pool distributes IP addresses to wired and wireless clients.',
      'WPA2/WPA3 encryption protects wireless traffic; change default admin credentials.'
    ],
    quiz: {
      passingScore: 75,
      questions: [
        {
          id: 'q14-1',
          type: 'multiple-choice',
          question: 'Which physical port on a SOHO wireless router should be connected to the cable/fiber Internet modem?',
          options: ['LAN Port 1', 'LAN Port 4', 'WAN / Internet Port', 'USB Console Port'],
          correctAnswer: 2,
          explanation: 'The WAN (Internet) port is dedicated to connecting to the external broadband modem or ISP uplink.'
        },
        {
          id: 'q14-2',
          type: 'scenario',
          question: 'A technician configures a router LAN IP as 192.168.1.1/24. They configure the DHCP pool from 192.168.1.100 to 192.168.1.200. What happens if a network printer is manually given static IP 192.168.1.150?',
          options: [
            'The printer will immediately explode',
            'Risk of an IP address conflict if the DHCP server leases 192.168.1.150 to a laptop',
            'The router will block all wireless signals',
            'The printer will only print in black and white'
          ],
          correctAnswer: 1,
          explanation: 'Assigning a static IP inside the active DHCP dynamic pool creates an IP conflict risk when the DHCP server offers that same address to another device. Static IPs should reside outside the pool (e.g. 192.168.1.20).'
        }
      ]
    },
    associatedLabId: 10
  },
  {
    id: 15,
    slug: 'network-services-applications',
    title: 'Network Services and Applications',
    category: 'Services & Operations',
    durationHours: 1.3,
    overview: 'Examine essential application-layer network services. Understand how centralized DNS, DHCP, and Web (HTTP/HTTPS) services collaborate to deliver modern digital experiences, and how client applications communicate with remote daemons.',
    objectives: [
      'Describe the operation and roles of centralized network server services.',
      'Demonstrate how DNS and Web servers interact during an online transaction.',
      'Configure DNS resource records and test resolution from client workstations.',
      'Identify symptoms of server service outages and verify service reachability.'
    ],
    lessons: [
      {
        id: '15-1',
        title: 'Core Server Services: Web and DNS',
        durationMinutes: 22,
        content: `In modern enterprise networks, servers run background software processes called **daemons** or **services** that listen on standardized transport ports for incoming requests:

### 1. Web Service (HTTP/HTTPS)
- Listens on TCP port 80 (HTTP) and TCP port 443 (HTTPS).
- When a client sends an HTTP GET request, the web server software (e.g., Apache, Nginx, Microsoft IIS) locates the requested HTML file, images, and stylesheets, and streams them back to the client.

### 2. DNS Service
- Listens on UDP port 53.
- Maintains a database of zone files with DNS records (A, AAAA, CNAME, MX).
- When an employee types \`intranet.elohim.local\`, the DNS service queries its database and returns the server's private IP (\`192.168.1.50\`).`,
        keyTakeaways: [
          'Servers run service daemons that listen continuously on specific port numbers.',
          'Web servers process HTTP/HTTPS requests on ports 80 and 443.',
          'DNS servers resolve private and public domain names to IP addresses on port 53.'
        ]
      },
      {
        id: '15-2',
        title: 'Client-Service Interaction Workflow',
        durationMinutes: 20,
        content: `Trace the complete lifecycle when PC1 accesses an internal company portal:

1. **Step 1: Configuration Verification**:
   - PC1 checks its local adapter settings: IP \`192.168.1.10\`, Mask \`255.255.255.0\`, DNS Server \`192.168.1.50\`.
2. **Step 2: DNS Query**:
   - PC1 sends a UDP packet to \`192.168.1.50:53\`: *"What is the IP for portal.elohim.local?"*
   - Server returns: *\`192.168.1.50\`*.
3. **Step 3: Web Connection (TCP)**:
   - PC1 initiates a TCP 3-way handshake with \`192.168.1.50:80\`.
4. **Step 4: HTTP Request & Render**:
   - PC1 sends \`GET / HTTP/1.1\`.
   - Server returns \`HTTP/1.1 200 OK\` along with the website HTML content!`,
        keyTakeaways: [
          'Clients resolve domain names first before attempting TCP connections.',
          'Communication involves multiple protocols working in a coordinated chain.',
          'Failure of any single service in the chain breaks the entire user experience.'
        ]
      }
    ],
    summary: [
      'Server services listen continuously on designated ports (HTTP: 80, HTTPS: 443, DNS: 53).',
      'DNS translates names to IP addresses before web traffic can begin.',
      'Web servers receive HTTP GET requests and respond with web pages and assets.'
    ],
    quiz: {
      passingScore: 75,
      questions: [
        {
          id: 'q15-1',
          type: 'multiple-choice',
          question: 'On which transport port does a standard unencrypted HTTP web server listen for incoming client connections?',
          options: ['Port 22', 'Port 53', 'Port 80', 'Port 443'],
          correctAnswer: 2,
          explanation: 'Standard unencrypted HTTP web servers listen on TCP port 80 (HTTPS listens on port 443).'
        },
        {
          id: 'q15-2',
          type: 'scenario',
          question: 'A student can ping the web server IP 192.168.1.50 directly with 0% loss, but when entering http://portal.local into their browser, it displays "Cannot resolve host". What service is missing or misconfigured?',
          options: [
            'The Ethernet cable is unplugged',
            'DNS service is disabled or has no A-record for portal.local',
            'The computer hard drive is full',
            'The keyboard is broken'
          ],
          correctAnswer: 1,
          explanation: 'Because direct IP pinging works, the network and web server are alive. The inability to resolve the domain name indicates that DNS is offline or missing the record.'
        }
      ]
    },
    associatedLabId: 12
  },
  {
    id: 16,
    slug: 'basic-network-troubleshooting',
    title: 'Basic Network Troubleshooting',
    category: 'Services & Operations',
    durationHours: 1.5,
    overview: 'Master the systematic troubleshooting methodologies used by professional network engineers. Learn the top-down, bottom-up, and divide-and-conquer approaches. Master diagnostic utilities: ping, ipconfig, tracert, nslookup, and arp.',
    objectives: [
      'Apply structured troubleshooting methodologies (Bottom-Up, Top-Down, Divide-and-Conquer).',
      'Diagnose common network issues (physical disconnects, incorrect IPs, duplicate IPs, wrong gateway).',
      'Use command-line utilities (ipconfig, ping, tracert, arp, nslookup) to isolate network faults.',
      'Interpret realistic command outputs to identify root causes of network failures.'
    ],
    lessons: [
      {
        id: '16-1',
        title: 'Structured Troubleshooting Methodologies',
        durationMinutes: 24,
        content: `When a user calls and says *"The Internet is down!"*, an experienced network technician does **not** guess randomly. They apply a structured troubleshooting methodology:

### 1. Bottom-Up Approach (Physical to Application)
Start at Layer 1 and work upward:
- *Check Physical Layer*: Is the cable plugged in? Are link LEDs illuminated?
- *Check Data Link Layer*: Is the switch port active? Are MAC addresses learned?
- *Check Network Layer*: Does the host have a valid IP? Can it ping its default gateway?
- *Check Transport/Application Layer*: Is the port listening? Is DNS resolving?

### 2. Top-Down Approach (Application to Physical)
Start with the software application and work downward:
- Check if the web browser or application is configured with correct proxy or URL.
- Test if other applications (email, chat) are working. If all applications fail, drop down to check Layer 3 IP connectivity.

### 3. Divide-and-Conquer Approach (Most Popular)
Start in the middle (Layer 3 - Network Layer):
- Run a \`ping\` to the Default Gateway.
  - If the ping **succeeds**, you immediately know Layers 1, 2, and local Layer 3 are healthy! Focus on remote routing, DNS, or server applications.
  - If the ping **fails**, drop down to investigate local cables, switch ports, and local IP configuration!`,
        keyTakeaways: [
          'Structured troubleshooting prevents wasted time and random guessing.',
          'Bottom-Up verifies physical hardware first; Top-Down verifies applications first.',
          'Divide-and-Conquer begins at Layer 3 (ping) to quickly cut the problem space in half.'
        ]
      },
      {
        id: '16-2',
        title: 'The Diagnostic Toolkit',
        durationMinutes: 24,
        content: `### 1. ipconfig / ipconfig /all
Displays all current TCP/IP network configuration values.
- **Symptom to spot**: An IP starting with \`169.254.x.x\` indicates an **APIPA (Automatic Private IP Addressing)** address! This proves the device failed to reach a DHCP server.

### 2. ping (Packet Internet Groper)
Tests Layer 3 reachability to a remote host:
- *Reply from ...*: Connectivity is verified.
- *Request timed out*: Packet reached destination but no reply returned, or packet was dropped along the path.
- *Destination host unreachable*: Local router has no route to the destination network, or default gateway is missing.

### 3. tracert (Traceroute)
Sends packets with incrementing TTL (Time-To-Live) values to discover every intermediate router hop along the path to a destination. Identifies exactly which router in the chain dropped the packet!

### 4. nslookup
Queries DNS servers directly to test whether domain names are resolving properly.

### 5. arp -a
Displays the operating system's ARP cache, verifying that the host has successfully resolved the MAC address of its default gateway and local neighbors.`,
        keyTakeaways: [
          'An IP address of 169.254.x.x (APIPA) indicates that DHCP discovery failed.',
          'Tracert reveals every router hop along the path to isolate exactly where traffic fails.',
          'nslookup diagnoses DNS name resolution independent of web browsers.'
        ]
      }
    ],
    summary: [
      'Apply structured methodologies: Bottom-Up, Top-Down, or Divide-and-Conquer.',
      'Use ipconfig to verify IP, subnet mask, default gateway, and DNS configuration.',
      '169.254.x.x indicates DHCP failure (APIPA).',
      'Ping tests end-to-end reachability; tracert identifies the failing hop along the path.'
    ],
    quiz: {
      passingScore: 75,
      questions: [
        {
          id: 'q16-1',
          type: 'multiple-choice',
          question: 'A student runs ipconfig on their laptop and sees IPv4 Address: 169.254.45.88. What does this indicate?',
          options: [
            'The laptop is successfully connected to high-speed fiber Internet',
            'The laptop failed to communicate with a DHCP server and assigned itself an APIPA address',
            'The laptop monitor resolution is set incorrectly',
            'The laptop hard drive is running out of disk space'
          ],
          correctAnswer: 1,
          explanation: '169.254.0.0/16 is the APIPA address range assigned by operating systems when no DHCP server responds to a DHCP Discover broadcast.'
        },
        {
          id: 'q16-2',
          type: 'scenario',
          question: 'A computer cannot access the Internet. You ping the loopback address (127.0.0.1) and it succeeds. You ping the computer\'s own IP (192.168.1.10) and it succeeds. You ping the Default Gateway (192.168.1.1) and it times out. What should you check next?',
          options: [
            'Reinstall the computer operating system',
            'Check the physical cable between the computer and switch, and check the router interface',
            'Change the computer desktop background wallpaper',
            'Call the power company'
          ],
          correctAnswer: 1,
          explanation: 'Pinging loopback and own IP proves the local TCP/IP stack is working. Inability to ping the default gateway points to a local Layer 1/2 connection issue or router offline.'
        }
      ]
    },
    associatedLabId: 13
  },
  {
    id: 17,
    slug: 'network-security-course-review',
    title: 'Network Security and Course Review',
    category: 'Security & Beyond',
    durationHours: 1.5,
    overview: 'Explore network security fundamentals including the CIA Triad, common cyber threats (malware, phishing, DoS, spoofing), defense-in-depth strategies, and safe networking habits. Review the entire curriculum and explore networking career pathways.',
    objectives: [
      'Explain the principles of the CIA Triad (Confidentiality, Integrity, Availability).',
      'Identify common network security threats including malware, social engineering, and DoS.',
      'Describe fundamental security countermeasures: firewalls, strong passwords, and encryption.',
      'Review all major course milestones and examine IT and networking career certifications.'
    ],
    lessons: [
      {
        id: '17-1',
        title: 'Network Security Fundamentals: The CIA Triad',
        durationMinutes: 20,
        content: `Information security is built on three foundational pillars known as the **CIA Triad**:

1. **Confidentiality**: Ensuring that sensitive information is accessible only to authorized individuals. Protected using strong **encryption** (e.g., HTTPS, WPA3, SSH) and authentication.
2. **Integrity**: Ensuring that data has not been altered, tampered with, or corrupted in transit. Protected using **cryptographic hashes** (SHA-256) and digital signatures.
3. **Availability**: Ensuring that authorized users have timely, reliable access to network resources and services when needed. Protected using **hardware redundancy**, backups, and DDoS mitigation.`,
        keyTakeaways: [
          'The CIA Triad comprises Confidentiality, Integrity, and Availability.',
          'Encryption safeguards confidentiality; cryptographic hashes safeguard integrity.',
          'Redundant hardware and resilient links ensure high availability.'
        ]
      },
      {
        id: '17-2',
        title: 'Common Threats and Defense-in-Depth',
        durationMinutes: 22,
        content: `### Common Network Threats:
- **Malware**: Malicious software including viruses, worms, ransomware, and Trojan horses.
- **Phishing & Social Engineering**: Deceiving humans into revealing credentials or clicking malicious links.
- **Man-in-the-Middle (MitM)**: An attacker intercepts communication between two hosts (e.g., via ARP spoofing or rogue Wi-Fi APs).
- **Denial of Service (DoS / DDoS)**: Flooding a server with millions of bogus requests to exhaust its resources and take it offline.

### Defense-in-Depth (Layered Defense):
Never rely on a single security measure. Deploy multiple layers of defense:
\`\`\`
[ Perimeter Firewall ] -> [ Network Segmentation/VLANs ] -> [ Antivirus / EDR ] -> [ Strong Passwords & MFA ] -> [ User Training ]
\`\`\``,
        keyTakeaways: [
          'Human social engineering is frequently the easiest attack vector for adversaries.',
          'Defense-in-depth deploys multiple overlapping security controls.',
          'Multi-Factor Authentication (MFA) drastically reduces unauthorized account takeovers.'
        ]
      },
      {
        id: '17-3',
        title: 'Course Review & Networking Career Pathways',
        durationMinutes: 24,
        content: `### Comprehensive Course Review:
You have mastered the foundational building blocks of computer networking:
- **Modules 1-5**: Network components, topologies (Star), physical media (UTP/Fiber), and data transmission.
- **Modules 6-11**: The 7-layer OSI model, 4-layer TCP/IP stack, Ethernet frames & MAC learning, IPv4 addressing, Subnet masks & Default Gateways, TCP vs UDP, and core protocols (DNS, DHCP, HTTP, ARP).
- **Modules 12-16**: Wireless networks, LAN building, wireless router configuration, network services, and systematic troubleshooting.

### Career Opportunities in Networking:
- **Network Support Technician**: Installs cabling, configures client devices, and troubleshoots LAN connectivity.
- **Network Administrator**: Manages enterprise switches, routers, firewalls, and server infrastructure.
- **Network Security Engineer**: Protects enterprise perimeters and monitors for security breaches.
- **Next Academic Step**: Cisco Certified Network Associate (CCNA) certification, CompTIA Network+, and advanced cloud networking.`,
        keyTakeaways: [
          'You have developed practical, hands-on competencies in computer networking fundamentals.',
          'Networking skills open career opportunities across all sectors of the global tech economy.',
          'Elohim Academy congratulates you on completing the curriculum!'
        ]
      }
    ],
    summary: [
      'The CIA Triad (Confidentiality, Integrity, Availability) guides network defense.',
      'Defense-in-depth uses layered controls: firewalls, encryption, MFA, and backups.',
      'Networking fundamentals provide the foundation for CCNA and IT career credentials.'
    ],
    quiz: {
      passingScore: 75,
      questions: [
        {
          id: 'q17-1',
          type: 'multiple-choice',
          question: 'Which component of the CIA Triad ensures that sensitive medical or financial data cannot be read by unauthorized eavesdroppers on a network?',
          options: ['Confidentiality', 'Integrity', 'Availability', 'Attenuation'],
          correctAnswer: 0,
          explanation: 'Confidentiality ensures that only authorized entities can access and view sensitive information, typically enforced via encryption.'
        },
        {
          id: 'q17-2',
          type: 'multiple-choice',
          question: 'What security strategy involves deploying multiple overlapping layers of security controls (such as firewalls, antivirus, MFA, and user training)?',
          options: ['Single Point of Failure', 'Defense-in-Depth', 'Zero Redundancy', 'Plaintext Networking'],
          correctAnswer: 1,
          explanation: 'Defense-in-Depth is a layered defense strategy where multiple independent security mechanisms protect assets in case any single control fails.'
        }
      ]
    },
    associatedLabId: 13
  }
];
