import type { VideoLesson } from '../types/video';

/**
 * Curated 28-Lecture Video Curriculum:
 * "Introduction to Networking for Cybersecurity and Network" (Zero To Mastery)
 *
 * Source: Official Elohim Academy Course Repository & Drive Media
 * Includes full synchronized transcripts, chapters, and timeline checkpoints.
 */
export const allVideoLessons: VideoLesson[] = [
  {
    id: 'ztm-vid-1',
    moduleId: 1,
    lessonId: '1-vid-1',
    title: 'Lecture 1: What is Networking',
    description: "Foundational introduction to computer networks, resource sharing, and modern connectivity.",
    durationSeconds: 223,
    videoUrl: 'https://drive.google.com/file/d/15MKk_A2Z1JiRObGfbqF0ScX-0Q55Z9Og/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/15MKk_A2Z1JiRObGfbqF0ScX-0Q55Z9Og/preview',
    language: 'English',
    learningObjectives: ["Define what a computer network is.", "Understand why networks are essential in computing.", "Identify end-user devices and network communication."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 78 },
      { title: 'Practical Applications & Summary', timestampSeconds: 167 }
    ],
    checkpoints: [
      {
        id: 'chk-1-1',
        timestampSeconds: 100,
        title: 'What is Networking Concept Check',
        question: "What is the primary definition of a computer network?",
        options: ["Connecting devices to share data and resources", "A hardware processor cooling unit", "An isolated offline computer hard drive", "A type of physical motherboard cable"],
        correctAnswer: 0,
        explanation: "A computer network is the practice of interconnecting two or more devices to share information, services, and hardware resources.",
        points: 25
      },
      {
        id: 'chk-1-2',
        timestampSeconds: 189,
        title: 'What is Networking Advanced Checkpoint',
        question: "Which of the following is an everyday example of computer networking?",
        options: ["Browsing a website hosted on a remote server", "Writing on a physical notepad", "Changing the battery in an analog clock", "Unplugging a computer power cord"],
        correctAnswer: 0,
        explanation: "Browsing websites, sending emails, and streaming media all rely on client-server computer networks.",
        points: 25
      }
    ],
    transcript: `Hello everyone and welcome to this bite -sized course on networking. Now in this course we will be focusing on basics of networking and we will try to explain things such as why is networking important and how does a simple network work. Also we will talk about what different types of networks are there and all the general things about networking. So by the end of this mini -course you should know exactly how a simple network functions. Ok, but let us start from the very basics and that would be to define what even is networking. Well, networking, simply put, is the practice of connecting multiple devices or computers to share information and resources. It is like building a digital highway that allows data to flow seamlessly from one point to another. Now before computers were connected, you could only perform tasks on one machine and if you needed to transfer something to a different machine, you would need to physically take the data on a disk or a drive and walk to the other machine to import that data. Networking solved that as now we can transfer and share data to the other side of the world in a matter of seconds. Now that we know the definition of networking, let's explore why is it so important. Well, there are many reasons why networking is important and why it changed the world as much as it did. First reason we already mentioned and that is global connectivity. Networking connects people and businesses around the world, fostering global communication and collaboration. It allows us to send emails, make video calls, and share information with anyone, anywhere. It also provides efficiency and productivity, since in the business world, networking enhances efficiency by enabling employees to access shared resources and data. This also boosts productivity and streamlines operations. Now another benefit of networking is information sharing. Information sharing was revolutionized with introduction of networking. Social networking platforms and websites have changed the way we share information, ideas, and experiences with global audience. Networking also had an economic impact, since networking has become an integral part of the global economy. We have e -commerce, online banking, and digital transactions which all rely on secure networks. And let us not forget the innovation. Networking fuels technological innovation. It's the foundation of the Internet of Things, smart homes, and for example, autonomous vehicles. So we can say that in conclusion, networking is the backbone of our digital age. It connects us, empowers us, and fuels innovation. So whether you're sending an email, browsing social media, or streaming a movie, remember that networking is the invisible force that keeps our interconnected world running smoothly. Alright, now that we know the definition of networking and why networking is important in today's world, it is time to shift our focus to the technical sides of networking. So we will start off by discussing what different types of networks are there.`
  },
  {
    id: 'ztm-vid-2',
    moduleId: 3,
    lessonId: '3-vid-2',
    title: 'Lecture 2: Different Types of Networks',
    description: "Exploration of network categorizations including LAN, WAN, MAN, PAN, and SAN architectures.",
    durationSeconds: 305,
    videoUrl: 'https://drive.google.com/file/d/1asoX-cokgzO329vnhQx9emmCoryRU_QM/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1asoX-cokgzO329vnhQx9emmCoryRU_QM/preview',
    language: 'English',
    learningObjectives: ["Differentiate between LAN, WAN, and PAN networks.", "Understand geographical constraints of network classifications.", "Recognize enterprise vs personal network architectures."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 106 },
      { title: 'Practical Applications & Summary', timestampSeconds: 228 }
    ],
    checkpoints: [
      {
        id: 'chk-2-1',
        timestampSeconds: 137,
        title: 'Different Types of Networks Concept Check',
        question: "Which network classification spans a small geographical area such as a single home or office?",
        options: ["Local Area Network (LAN)", "Wide Area Network (WAN)", "Global Area Network (GAN)", "Interplanetary Network (IPN)"],
        correctAnswer: 0,
        explanation: "A Local Area Network (LAN) operates over a limited physical area like a home, school laboratory, or office floor.",
        points: 25
      },
      {
        id: 'chk-2-2',
        timestampSeconds: 259,
        title: 'Different Types of Networks Advanced Checkpoint',
        question: "What type of network is typically created when connecting Bluetooth headphones to a smartphone?",
        options: ["Personal Area Network (PAN)", "Wide Area Network (WAN)", "Metropolitan Area Network (MAN)", "Storage Area Network (SAN)"],
        correctAnswer: 0,
        explanation: "A PAN (Personal Area Network) covers personal devices in the immediate vicinity of an individual.",
        points: 25
      }
    ],
    transcript: `Ok, let us start with something simple. We mentioned in the last lecture what exactly networking is and why it is important as well as what impact it had in the last decades but now let us get more technical and discuss what different types of networks are there. So there are several types that I want you to remember and that you will hear a lot about. Here are the four main ones. We have PAN, LAN, MAN and WAN. Now PAN is short for Personal Area Network, LAN is short for Local Area Network, MAN is short for Metropolitan Area Network and WAN is short for Wide Area Network. So let's start by discussing what PAN is. So PAN or Personal Area Network is the most basic type of computer network. A Personal Area Network connects electronic devices within a user's immediate area. The size of a PAN ranges from a few centimeters to a few meters. One of the most common real -world examples of PAN is the connection between a Bluetooth earpiece and a smartphone. PANs can also connect laptops, tablets, printers, keyboards and other computerized devices. Now PAN network connections can either be wired or wireless. Wired connections methods include USB and FireWire while wireless connection methods include Bluetooth which is the most common but also Wi -Fi, IRDA and ZigBee. The next one that we want to know about which is the one that you will mostly encounter and hear about and that is LAN or Local Area Network. A Local Area Network is a collection of devices connected together in one physical location such as a building, an office or home. A LAN can be small or large ranging from a home network with one user to an enterprise network with thousands of users and devices in an office or school. Usually the distance that it covers can be anything from several meters up to 2 kilometers. Now regardless of size, a LAN's single defining characteristic is that it connects devices that are in a single, limited area. In general, there are two types of LANs which are client -server LANs and peer -to -peer LANs. Examples of LAN are networking in a home, school, library, laboratory, college, office and so on. Now besides LAN, we also have something that you won't hear that often about and that is Metropolitan Area Network. Now a MAN is larger than Local Area Network but smaller than a Wide Area Network. This is the type of computer network that connects computers over a geographical distance through a shared communication path over a city, town or metropolitan area. This network mainly uses FDDI or CDDI and ATM as the technology with a range from 5 kilometers to 50 kilometers. Its transmission speed is average and it is difficult to maintain and it also comes with a pretty high cost. And lastly, we have WAN or Wide Area Network. Now a Wide Area Network is a larger network of information that is not tied to a single location. WANs can facilitate communication, the sharing of information and much more between devices from around the world through something called a WAN provider. WANs can be vital for international businesses but they are also essential for everyday use as the Internet is considered the largest WAN in the world. If Wide Area Connections didn't exist, organizations would be isolated to restricted areas or specific geographic regions. Local Area Networks would allow organizations to work within their building but growth to outside areas, either different cities or different countries would not be possible. It is important to mention that WANs are very difficult to maintain. Ok, now these would be some common types of networks that you will hear about as well as their basic characteristics. Besides these, you will also hear about VLANs or Wireless Local Area Network, Storage Area Network or SAN and Virtual Private Network or VPN but the ones that we mentioned in this video are the ones that you should definitely remember. Ok, now that we mentioned most common types of networks, let us discuss further and in more details about Local Area Network and Wide Area Network in the next lecture.`
  },
  {
    id: 'ztm-vid-3',
    moduleId: 3,
    lessonId: '3-vid-3',
    title: 'Lecture 3: LAN vs. WAN',
    description: "Comprehensive comparison between Local Area Networks (LAN) and Wide Area Networks (WAN).",
    durationSeconds: 266,
    videoUrl: 'https://drive.google.com/file/d/158dbEWcr7l4zbEh1eMhhplWndr6JgAQn/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/158dbEWcr7l4zbEh1eMhhplWndr6JgAQn/preview',
    language: 'English',
    learningObjectives: ["Identify the structural differences between LANs and WANs.", "Understand how WAN technologies connect remote geographic offices.", "Recognize the Internet as the world's largest public WAN."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 93 },
      { title: 'Practical Applications & Summary', timestampSeconds: 199 }
    ],
    checkpoints: [
      {
        id: 'chk-3-1',
        timestampSeconds: 119,
        title: 'LAN vs. WAN Concept Check',
        question: "What is the most accurate distinction between a LAN and a WAN?",
        options: ["LANs cover local sites; WANs interconnect geographically dispersed locations", "LANs only use wireless; WANs only use fiber", "LANs do not require IP addresses; WANs do", "LANs can only connect two devices"],
        correctAnswer: 0,
        explanation: "LANs serve localized sites, whereas WANs connect disparate offices across cities, states, or continents through service providers.",
        points: 25
      },
      {
        id: 'chk-3-2',
        timestampSeconds: 226,
        title: 'LAN vs. WAN Advanced Checkpoint',
        question: "Which is considered the largest and most well-known public WAN in existence?",
        options: ["The Global Internet", "A campus university Wi-Fi", "A home printer Bluetooth connection", "An internal corporate intranet switch"],
        correctAnswer: 0,
        explanation: "The Internet is the ultimate interconnected global collection of public and private Wide Area Networks.",
        points: 25
      }
    ],
    transcript: `Alright, I want to talk a little bit more about the most common two types of networks which are Local Area Network and Wide Area Network. So do you remember from the last video what LAN and WAN are? LAN we said is Local Area Network. This is typically found in your homes, offices, schools, libraries or generally in smaller places. It is designed for connecting devices like computers, printers and servers in a close proximity environment. So let's for example take home network in this case. Your home network is a Local Area Network or LAN. It consists of several devices including your laptops, computers, printers, mobile phones and a router. Now router is a device which we will talk about in more details in the next lecture. But for this case just remember that router is an important device inside a network. All these devices are in close proximity of one another which is why it is called Local Area Network. Now keep in mind there is also something called VLAN which we mentioned in the last lecture and that stands for Wireless Local Area Network and it is the same thing just for wireless devices. These devices inside of Local Area Network are then given something called private or local IP addresses. IP addresses are also something that we will talk about later but for now remember that these local IP addresses are something that these devices use to communicate inside the Local Area Network. Another thing about LANs is that they are typically owned, operated and controlled by a single organization or entity. This allows for a high level of customization and security. LANs also typically offer higher data transfer speeds and bandwidths compared to Wide Area Network. This is because LANs are designed for local and internal use allowing for faster communication between devices. Also Local Area Networks are generally more cost effective to set up and maintain since they cover smaller areas and involve fewer networking resources. Now WANs on the other hand is a Wide Area Network. In its simplest form, a Wide Area Network is a collection of Local Area Networks or other networks that communicate with one another. A Wide Area Network is essentially a network of networks, with the Internet being the world's largest WAN. Examples of WANs include the Internet, a global corporate network connecting offices worldwide or a telecommunication network spanning a country. Wide Area Networks can also be used in a military. Now some of the advantages of Wide Area Networks are that you can share information and files over a larger area. WAN helps you to cover a larger geographical area, so for example, business offices situated at longer distances can easily communicate, thanks to Wide Area Network. But some of the disadvantages of WAN is that the initial setup cost of it is quite high. It is difficult to maintain the WAN network as you need skilled technicians and network administrators. It also requires more time to resolve issues because of the involvement of multiple wired and wireless technologies. So these would be some of the basic stuff to remember. So let's recap real quick. In summary, LANs and WANs serve different purposes based on their geographic coverage and scale. LANs are localized networks used for internal communication within a limited area, while Wide Area Networks connect LANs across larger geographic regions enabling global communication. Each has its own advantages and they are often used in conjunction to create a comprehensive network infrastructure.`
  },
  {
    id: 'ztm-vid-4',
    moduleId: 1,
    lessonId: '1-vid-4',
    title: 'Lecture 4: Understanding a Simple Network - Part 1',
    description: "Hands-on breakdown of how a simple home or office network passes packets between devices.",
    durationSeconds: 60,
    videoUrl: 'https://drive.google.com/file/d/1WkXajDdeRy3w5nb_zIEmggVR9RbAMTDu/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1WkXajDdeRy3w5nb_zIEmggVR9RbAMTDu/preview',
    language: 'English',
    learningObjectives: ["Trace data flow from a PC to an access point and router.", "Understand default gateways in small networks.", "Identify physical connection points."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 21 },
      { title: 'Practical Applications & Summary', timestampSeconds: 45 }
    ],
    checkpoints: [
      {
        id: 'chk-4-1',
        timestampSeconds: 27,
        title: 'Understanding a Simple Network - Part 1 Concept Check',
        question: "In a simple home network, which device routes packets from your local devices to your Internet Service Provider (ISP)?",
        options: ["The Home Gateway / Router", "A passive USB hub", "The computer monitor", "The network patch cable"],
        correctAnswer: 0,
        explanation: "The home router serves as the default gateway connecting the private local network to the public ISP network.",
        points: 25
      },
      {
        id: 'chk-4-2',
        timestampSeconds: 51,
        title: 'Understanding a Simple Network - Part 1 Advanced Checkpoint',
        question: "What does a client PC need to communicate outside its immediate local network?",
        options: ["A configured Default Gateway IP", "A dedicated server CPU", "An analog modem dialer", "A secondary optical drive"],
        correctAnswer: 0,
        explanation: "The default gateway IP directs traffic destined for remote network addresses.",
        points: 25
      }
    ],
    transcript: `Ok, let us make a quick pause. I just want to recap what are the goals for this course. The goals would be to actually understand how a small network works. And if you can see in front of you, we have an image where everything is exchanged with question marks. This image is actually a small network. And these question marks exchange various different information such as devices, protocols and other ways of communication inside a network. All of this is something that we are yet to cover, so as the lectures go by and as we gain more knowledge, we will be updating this image and hopefully by the end of the course you will fully understand how a simple network functions. Alright, let's not make this any longer and let's move on to the next lecture where we are going to shift our focus on MAC addresses.`
  },
  {
    id: 'ztm-vid-5',
    moduleId: 7,
    lessonId: '7-vid-5',
    title: 'Lecture 5: MAC Addresses',
    description: "Deep dive into physical Media Access Control (MAC) addresses, Layer 2 hardware identifiers, and NICs.",
    durationSeconds: 193,
    videoUrl: 'https://drive.google.com/file/d/1Rl8W3Plq27bSfle_jnF_J0KJtchlQIhf/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1Rl8W3Plq27bSfle_jnF_J0KJtchlQIhf/preview',
    language: 'English',
    learningObjectives: ["Understand the 48-bit hexadecimal MAC address structure.", "Differentiate between physical MAC addresses and logical IP addresses.", "Learn how network switches utilize MAC addresses."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 67 },
      { title: 'Practical Applications & Summary', timestampSeconds: 144 }
    ],
    checkpoints: [
      {
        id: 'chk-5-1',
        timestampSeconds: 86,
        title: 'MAC Addresses Concept Check',
        question: "How many bits make up a standard physical Media Access Control (MAC) address?",
        options: ["48 bits (6 octets/bytes)", "32 bits", "128 bits", "64 bits"],
        correctAnswer: 0,
        explanation: "MAC addresses are 48 bits long, usually represented in hexadecimal format (e.g., 00:1A:2B:3C:4D:5E).",
        points: 25
      },
      {
        id: 'chk-5-2',
        timestampSeconds: 164,
        title: 'MAC Addresses Advanced Checkpoint',
        question: "Can two physical network interfaces on the same network have the exact same factory MAC address?",
        options: ["No, MAC addresses are globally unique hardware identifiers", "Yes, all laptops share identical MACs", "Yes, MACs change on every reboot", "Only if they use Wi-Fi"],
        correctAnswer: 0,
        explanation: "Manufacturers hardcode unique Organizationally Unique Identifiers (OUI) ensuring physical MAC uniqueness.",
        points: 25
      }
    ],
    transcript: `Ok, we talked about LAN and other types of networks in previous two videos. But before we dive into different network devices and their purpose, we must first mention how are these devices identified on these networks. There are two main things that identify a device inside a network. We have MAC addresses and IP addresses. Now, the main difference between these two is that MAC addresses are unique, while IP addresses are not always unique for every device. Now, since we will talk about IP addresses later in the course, let us now shift our focus just on talking about MAC addresses. So what are MAC addresses? A MAC or Media Access Control address, also known as hardware address or physical address, is a unique identifier assigned to a network interface controller or network adapter in a computer or networking device. Now MAC addresses are used at the data link layer or layer 2 of the OSI model to identify devices within a local network, such as an Ethernet or Wi -Fi network. Some of the key characteristics of MAC address is, as we mentioned, uniqueness. Each MAC address in the world should be globally unique. This uniqueness is ensured by Institute of Electrical and Electronics Engineers, which allocates specific blocks of MAC addresses to different manufacturers. Another characteristic of MAC address is that it is non -changing. While it is possible to change or spoof a MAC address, it is typically a permanent, factory -assigned identifier. MAC addresses are designed to remain constant for the life of the network interface. They are also fixed format, and this means that MAC addresses are typically represented as a series of 6 pairs of hexadecimal digits separated by colons or hyphens. The first 3 pairs often indicate the manufacturer's identifier, while the last 3 pairs are the device's unique identifier. Now, to understand this, here is an example of how a MAC address looks like. The first 6 digits of the MAC address, as we mentioned, identify the manufacturer, while the rightmost 6 digits represent the unique identifier assigned by the manufacturer to the specific network interface card or device. This identifier is unique among the devices produced by that manufacturer and is often referred to as the device ID. Alright, these would be the basic things that you should know about MAC addresses. Later in the course, we will see commands that allow us to find out our MAC address on our device, but for now, let us move on to the next lecture, where we will talk about important network devices or network components.`
  },
  {
    id: 'ztm-vid-6',
    moduleId: 2,
    lessonId: '2-vid-6',
    title: 'Lecture 6: Routers, Switches, Modems',
    description: "Hardware device examination: Functions and differences between Routers, Switches, and Modems.",
    durationSeconds: 466,
    videoUrl: 'https://drive.google.com/file/d/13Ik1PB0T-jU2qWKEZKYoSGhBbzsVuNAo/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/13Ik1PB0T-jU2qWKEZKYoSGhBbzsVuNAo/preview',
    language: 'English',
    learningObjectives: ["Distinguish Layer 2 switching from Layer 3 routing.", "Understand signal modulation in modems.", "Identify correct device deployment in network topologies."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 163 },
      { title: 'Practical Applications & Summary', timestampSeconds: 349 }
    ],
    checkpoints: [
      {
        id: 'chk-6-1',
        timestampSeconds: 209,
        title: 'Routers, Switches, Modems Concept Check',
        question: "What is the primary function of an Ethernet switch in a local network?",
        options: ["Forwarding frames between local devices based on MAC addresses", "Modulating analog signals onto fiber optics", "Assigning public DNS domain names", "Encrypting passwords on hard drives"],
        correctAnswer: 0,
        explanation: "Switches maintain MAC address tables to deliver Layer 2 frames directly to designated port recipients.",
        points: 25
      },
      {
        id: 'chk-6-2',
        timestampSeconds: 396,
        title: 'Routers, Switches, Modems Advanced Checkpoint',
        question: "At which layer does a standard network router primarily operate to forward packets between different subnets?",
        options: ["Layer 3 (Network Layer)", "Layer 1 (Physical Layer)", "Layer 7 (Application Layer)", "Layer 2 (Data Link Layer)"],
        correctAnswer: 0,
        explanation: "Routers inspect Layer 3 IP headers to determine path selection across different networks.",
        points: 25
      }
    ],
    transcript: `Ok, enough about types of networks, let's finally dive deeper and figure out what is network even consisted of and how does it actually work, how is data being transferred between the networks and how does each network know which device to forward which data to. Well these are the questions that we want an answer to and answer lies in the way that network is structured. There are several devices you may or may not have heard about and these include routers, switches and modems. These are crucial for example for your home network for you to be able to access internet from your computer . Of course it's the cables that are important but what's the use of cables if we don't know who to forward the packets to. So how does it all work? Well let's start by talking about routers. Now a router acts as the traffic director of a network. They are responsible for directing data packets between different networks such as local area networks and wide area networks. This leads us to routers number one purpose which is routing. Routers use routing tables and algorithms to determine the best path for data to travel from its source to its destination. They make decisions based on IP addresses ensuring data reaches its intended target efficiently. It is also important to remember that routers work at layer 3 of the OSI model which deals with IP addresses. Now the OSI model is something that we will talk about later in the course but for now just remember that router functions on layer 3. Now typically routers today will perform the functionality of both a router and a switch. That means that the router will have multiple Ethernet ports that devices can plug into. Another use of routers is for network segmentation. Routers help segment networks creating distinct broadcast domains. This segmentation enhances network security and reduces congestion. And also it is important to note that routers often perform NAT or Network Address Translation allowing multiple devices within a LAN to share a single public IP address. This conserves IPv4 address space and adds a layer of security. Now I do understand that some of the terms that we talked about might be confusing for you such as for example IPv4 or public and private IP or NAT but don't worry about it for now. This is something that we will talk about shortly. For now just focus on the main usage of these network devices. So let's repeat. Router is responsible for directing data packets between different networks by using routing tables to determine the best path for data to travel from its source to its destination. But what about switches? We mentioned that in some cases routers can perform both functionality of a router and a switch. But what is the functionality of a switch? Well, switches they use the MAC address of a device to send data only to the port the destination device is plugged into. Switches work at layer 2 of the OSI model which deals with MAC addresses. Switches maintain MAC address tables to understand which devices are connected to which ports. This enables them to make forwarding decisions efficiently. That cable going out of your PC into the switch port is written inside the MAC address table inside the switch so it knows exactly where your computer is and on which port should it forward the data to for it to arrive to your PC. Now some of the pros or usages of switches are switches form the majority of network devices in modern data networks and carry huge amounts of traffic in telecommunications provider networks. Switches provide the wired connections to desktop computers, wireless access points, printers, industrial machinery, and some Internet of Things devices. They offer full -duplet communication, connect network segments, boost network performance, and make effective use of available bandwidth. Now network switches can be easily confused with routers. However, they have different functions and operate on separate layers. These differences include things like, for example, a network switch is a layer 2 device on the OSI model and a router is primarily a layer 3 device. A router moves data between two or more computer networks while a switch facilitates the sharing of resources by connecting multiple devices on a single LAN. To determine the route and destination of a packet, a router examines the IP addresses of packets and a switch looks at the MAC address of each device to transfer data to the correct destination. Routers can work within both wired and Wi -Fi networks, but a switch is in most cases restricted to wired network connections. Ok, so these are some of the main differences, but we have to mention one more device, which is a modem. What is a modem? Essentially, a modem is the device that physically connects your network to your ISP's infrastructure. It establishes the initial internet connection by translating digital data from your network into a format that can be transmitted over the ISP's network. Modems are essential because they are designed to work with different types of physical connections and communication standards or protocols. Each type of modem is tailored to a specific type of infrastructure or medium allowing it to transmit and receive data over that medium effectively. Here are some examples. DSL modems are designed for transmitting data over standard copper telephone lines typically using the digital subscriber line technology. Cable modems are meant for transferring data over coaxial cable lines commonly used for cable television services. For example, fiber optic modems work with fiber optic lines which transmit data using light signals. Now, same as with switches, modems can also sometimes be confused with routers. So to summarize the differences that you should remember, we can say that modems and routers are complementary devices in a network. Modems provide the link between your network and your ISP enabling internet access while routers manage local network traffic and provide additional features like Wi -Fi connectivity and security. In many home network setups, these functions are combined into a single device for convenience known as a modem -router combo.`
  },
  {
    id: 'ztm-vid-7',
    moduleId: 5,
    lessonId: '5-vid-7',
    title: 'Lecture 7: Client Server vs. Peer to Peer',
    description: "Architecture comparison: Centralized Client-Server models vs decentralized Peer-to-Peer (P2P) systems.",
    durationSeconds: 192,
    videoUrl: 'https://drive.google.com/file/d/1DDdcuzTyADtki8t02Awg7UETfk2a_3O3/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1DDdcuzTyADtki8t02Awg7UETfk2a_3O3/preview',
    language: 'English',
    learningObjectives: ["Contrast centralized server administration with distributed P2P sharing.", "Identify common client-server and P2P protocols.", "Evaluate security and reliability trade-offs."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 67 },
      { title: 'Practical Applications & Summary', timestampSeconds: 144 }
    ],
    checkpoints: [
      {
        id: 'chk-7-1',
        timestampSeconds: 86,
        title: 'Client Server vs. Peer to Peer Concept Check',
        question: "In a client-server architecture, what is the role of the client?",
        options: ["To request services or data from a central server", "To store all enterprise databases", "To physically route Internet backbones", "To supply electric power to switches"],
        correctAnswer: 0,
        explanation: "Clients initiate requests for resources, services, or web pages hosted on servers.",
        points: 25
      },
      {
        id: 'chk-7-2',
        timestampSeconds: 163,
        title: 'Client Server vs. Peer to Peer Advanced Checkpoint',
        question: "What characterizes a Peer-to-Peer (P2P) network model?",
        options: ["Each computer can act as both a client and a server", "Only one central supercomputer exists", "Computers cannot share any files", "Clients require dedicated proxy cards"],
        correctAnswer: 0,
        explanation: "In P2P architectures, participating nodes share resources directly without requiring a centralized server.",
        points: 25
      }
    ],
    transcript: `Okay, client -server and peer -to -peer networks. What are the differences? Now before I say what is what, let me first define what is client and what is server. Client is a device that is requesting a remote service or that is using a remote service from a server. And as you might have guessed, server is a device that is hosting that service to the client. A most simple example which all of you are familiar with are websites. Website is a server that is hosting a webpage to you who wants to visit it. So your phone or laptop would be considered a client, while the website is considered a server. Now that we know this, it is rather simple to explain a client -server network. We can define it as the network that is organized around a central server that provides resources, services or data. Clients which can be individual computers or devices request and use these resources. Servers are responsible for managing resources such as files, databases, webpages or applications and clients access and use these resources by requesting them from the server. It is often considered centralized since servers in client -server networks are typically more powerful and have more resources such as CPU, more memory and larger storage compared to the client's devices. They handle requests and provide services to multiple clients simultaneously and that is the reason why they also have to be more powerful. Now on the other hand, peer -to -peer networks are opposite. Devices or peers in the network have equal status and can act as both client and server. Each device can request and provide resources to other devices in the network. It is also considered decentralized since peer -to -peer networks lack a central server. Instead, devices communicate directly with each other. They share resources such as files or processing power without relying on a central point of control. Each device in a peer -to -peer network is responsible for managing its own resources. Devices can share files, printers or other resources without needing a dedicated server. It is normal to consider that in general peer -to -peer networks are less costly than client -server networks. Alright, these would be the basic differences between these two so make sure to remember them. Now that we got basics of networking out of the way and that we discussed MAC addresses, types of networks as well as network devices and their use, let us shift our focus on discussing different network topologies in the next lecture. See you there.`
  },
  {
    id: 'ztm-vid-8',
    moduleId: 5,
    lessonId: '5-vid-8',
    title: 'Lecture 8: Understanding a Simple Network - Part 2',
    description: "Simple network analysis Part 2: Packet addressing, encapsulation, and interface negotiation.",
    durationSeconds: 60,
    videoUrl: 'https://drive.google.com/file/d/1m-Psi0APa3KF9UTwlUObxQL4pUJI_Swy/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1m-Psi0APa3KF9UTwlUObxQL4pUJI_Swy/preview',
    language: 'English',
    learningObjectives: ["Understand port negotiation and link speed.", "Trace message addressing from sender to receiver.", "Observe frame structure components."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 21 },
      { title: 'Practical Applications & Summary', timestampSeconds: 45 }
    ],
    checkpoints: [
      {
        id: 'chk-8-1',
        timestampSeconds: 27,
        title: 'Understanding a Simple Network - Part 2 Concept Check',
        question: "What process happens when two devices connect to agree on the highest common speed and duplex mode?",
        options: ["Auto-Negotiation", "DNS Forwarding", "DHCP Snooping", "Port Mirroring"],
        correctAnswer: 0,
        explanation: "Auto-negotiation enables network interfaces to automatically configure speed (10/100/1000 Mbps) and duplex settings.",
        points: 25
      },
      {
        id: 'chk-8-2',
        timestampSeconds: 51,
        title: 'Understanding a Simple Network - Part 2 Advanced Checkpoint',
        question: "Why is Full Duplex superior to Half Duplex Ethernet?",
        options: ["It allows simultaneous bidirectional transmission without collisions", "It consumes zero electrical power", "It replaces the need for IP addressing", "It restricts bandwidth to 10 Mbps"],
        correctAnswer: 0,
        explanation: "Full Duplex enables concurrent transmission and reception on dedicated cable pairs.",
        points: 25
      }
    ],
    transcript: `Ok, just a quick pause, here is an updated image of our simple network. And in the previous section we talked about some of the most common devices inside of a network, such as switches, routers and modems. We also mentioned that there are two main identifiers for each device inside of a network. We mentioned that those are MAC addresses and IP addresses. Now while we did discuss about MAC addresses, IP addresses are something that we will talk about later in the course. Now one more thing that we want to talk about in the course is how exactly these devices communicate. How do they transfer and share data? Well those are the questions for the future lectures, for now we are introduced to common network devices as well as MAC addresses. Now that we got that out of the way, let's go into the next section where we are going to talk about some of the most common network topologies out there.`
  },
  {
    id: 'ztm-vid-9',
    moduleId: 3,
    lessonId: '3-vid-9',
    title: 'Lecture 9: Star Topology',
    description: "Star Topology: Central hub/switch architecture, operational benefits, and fault tolerance.",
    durationSeconds: 143,
    videoUrl: 'https://drive.google.com/file/d/1C7FmZqyljA_rViAIF0AWsB4TVg4zUKwm/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1C7FmZqyljA_rViAIF0AWsB4TVg4zUKwm/preview',
    language: 'English',
    learningObjectives: ["Understand the central switch layout in star topologies.", "Analyze single-point-of-failure vulnerabilities.", "Explain why Star is the dominant modern LAN topology."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 50 },
      { title: 'Practical Applications & Summary', timestampSeconds: 107 }
    ],
    checkpoints: [
      {
        id: 'chk-9-1',
        timestampSeconds: 64,
        title: 'Star Topology Concept Check',
        question: "What is the central device in a modern wired star topology LAN?",
        options: ["An Ethernet Switch", "A coaxial terminator", "A client workstation", "A serial printer"],
        correctAnswer: 0,
        explanation: "Modern star topologies connect all peripheral hosts via dedicated point-to-point cables to a central switch.",
        points: 25
      },
      {
        id: 'chk-9-2',
        timestampSeconds: 121,
        title: 'Star Topology Advanced Checkpoint',
        question: "If one cable breaks in a star topology, what happens to the remaining hosts on the network?",
        options: ["Only that disconnected host loses connectivity; others continue operating", "The entire network immediately crashes", "All IP addresses are wiped", "The switch catches fire"],
        correctAnswer: 0,
        explanation: "Star topologies provide localized fault isolation\u2014a break in one branch does not bring down the entire network.",
        points: 25
      }
    ],
    transcript: `Alright, let us briefly describe different network topologies. We will start with one of the most common network setups which is called star network or star topology. Now in a star topology network, every node connects to a central network device which in this configuration could be something like a hub, a switch or a computer. The central network device acts as a server and the peripheral devices act as clients. Now each device on the network has a dedicated connection to the hub which essentially creates a structure that resembles a star and therefore it's called star network or star topology. Now some of the key components of a star network would include central hub and the central hub is typically once again a network switch and it serves as the focal point of the network. It manages and controls the data traffic between connected devices. Another key component are nodes which are individual devices or computers connected to the central hub. These can include things like computers, printers, servers or any other networked device. Now here are some of the advantages of a star topology network. Star topology network has centralized management of the network through the use of the central computer, hub or a switch. It is also easy to add other computers to the network and if one computer fails or stops working, the rest of the network continues to function normally. However, some of the disadvantages would be that it may have a higher cost of implementation, especially when using a switch or a router as the central network device. Now the central network device determines the performance and number of nodes that the network can handle. If however the central hub or switch or computer fails, the entire network goes down and all computers are disconnected from that network. Alright, that would be some basic important stuff regarding star topology networks and now let us discuss bus topology in the next lecture.`
  },
  {
    id: 'ztm-vid-10',
    moduleId: 3,
    lessonId: '3-vid-10',
    title: 'Lecture 10: Bus Topology',
    description: "Legacy Bus Topology: Shared backbone coaxial media, reflections, and termination.",
    durationSeconds: 158,
    videoUrl: 'https://drive.google.com/file/d/1KmwTtc2LvIKxC4CvS4EtSnDSEvTSNjlV/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1KmwTtc2LvIKxC4CvS4EtSnDSEvTSNjlV/preview',
    language: 'English',
    learningObjectives: ["Understand linear bus architecture and shared media.", "Explain the necessity of 50-ohm terminators.", "Analyze collision vulnerabilities in bus designs."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 55 },
      { title: 'Practical Applications & Summary', timestampSeconds: 118 }
    ],
    checkpoints: [
      {
        id: 'chk-10-1',
        timestampSeconds: 71,
        title: 'Bus Topology Concept Check',
        question: "What must be placed at both physical ends of a linear bus network cable?",
        options: ["Terminators (to prevent signal bounce/reflection)", "Secondary switches", "USB ports", "Wireless antennas"],
        correctAnswer: 0,
        explanation: "Terminators absorb electrical signals at cable ends to prevent signal reflection that corrupts data transmissions.",
        points: 25
      },
      {
        id: 'chk-10-2',
        timestampSeconds: 134,
        title: 'Bus Topology Advanced Checkpoint',
        question: "What major vulnerability exists in a physical bus topology?",
        options: ["A break in the central backbone cable halts all communication on the segment", "Hosts cannot run Windows", "Packets travel at the speed of sound", "Only one device can ever be plugged in"],
        correctAnswer: 0,
        explanation: "Any break in the linear trunk cable causes signal reflection, rendering the whole bus inoperable.",
        points: 25
      }
    ],
    transcript: `Alright, bus topology network. A bus topology is a network configuration in which all devices are connected to a single central cable, which is called the bus. This cable acts as a communication pathway and data travels along it, passing through each device on the network. Now each device on the network is equipped with something called network interface card that allows it to capture and process data packets that are relevant to it. Some of the advantages of bus topology would be that it is the easiest network topology for connecting peripherals or computers in a linear fashion. It works very efficiently when there is a small network. Now the length of the cable that is required is less length than in a star topology. Another benefit of this topology is that it is easy to connect or remove devices in this network without affecting any other devices. It is also very cost effective as compared to other network topologies. The bus topology however has lots of disadvantages and these would be that bus topology is not so great for larger networks. Also identification of problems becomes very difficult if the whole network goes down. Same goes for troubleshooting individual devices which also can be very hard to do so. Now one important thing about bus topology is that it needs terminators which are required at both ends of the main cable. And the reason why it is so good in a small network is because additional devices can slow the network down so the larger the network, the worse the topology works. And also it's important to note that if the main cable was to get damaged, the whole network would fail. And last thing that we want to mention about bus topology are its key components which include central cable or bus. And we already mentioned that the central cable is the backbone of the bus topology. It runs through the network connecting all devices to a single communication line. And we also have terminators which we mentioned, terminators are located at the end of the central cable. They are used to prevent signal reflection and ensure that data does not bounce back and create interference. And last we have nodes and nodes are simply devices connected to the central bus cable which include devices like computers, printers and other networked`
  },
  {
    id: 'ztm-vid-11',
    moduleId: 3,
    lessonId: '3-vid-11',
    title: 'Lecture 11: Ring Topology',
    description: "Ring Topology: Token passing protocol, unidirectional data flow, and dual-ring redundancy.",
    durationSeconds: 150,
    videoUrl: 'https://drive.google.com/file/d/1bHQ0-pmaAUVCS5OA30zV_gfVHF5qWg3x/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1bHQ0-pmaAUVCS5OA30zV_gfVHF5qWg3x/preview',
    language: 'English',
    learningObjectives: ["Explain closed-loop circular data paths.", "Understand Token Ring deterministic transmission.", "Compare single vs dual-ring fault recovery."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 52 },
      { title: 'Practical Applications & Summary', timestampSeconds: 112 }
    ],
    checkpoints: [
      {
        id: 'chk-11-1',
        timestampSeconds: 67,
        title: 'Ring Topology Concept Check',
        question: "How did classic Token Ring networks control which computer was permitted to transmit data?",
        options: ["By passing a special digital token frame sequentially around the ring", "By random broadcast shouting", "By relying on DNS servers", "By measuring cable temperature"],
        correctAnswer: 0,
        explanation: "A station can only transmit when it possesses the free token, eliminating collisions.",
        points: 25
      },
      {
        id: 'chk-11-2',
        timestampSeconds: 127,
        title: 'Ring Topology Advanced Checkpoint',
        question: "What technique does FDDI or modern metro dual-ring topology use to survive a fiber cut?",
        options: ["Counter-rotating ring wrapping", "Re-routing packets through Wi-Fi", "Shutting down the power grid", "Manual coaxial splicing"],
        correctAnswer: 0,
        explanation: "Dual rings wrap back onto the secondary counter-rotating ring to maintain continuity.",
        points: 25
      }
    ],
    transcript: `A ring topology is a network configuration where devices connections create a circular data path. Each network device is connected to two others like points on a circle. Now together, devices in ring topology are called a ring network. And inside of a ring network, packets of data travel from one device to the next one until they reach their destination. Most ring topologies allow packets to travel only in one direction, which is called a unidirectional ring network. But others may permit data to move in either direction, which would be called bidirectional. Now some of the advantages of ring topology would be that usually all data flows in one direction, reducing the chance of packet collisions. A network server is also not needed to control network connectivity between each workstation or device and data can transfer between these workstations at very high speeds. It's also important to note that additional workstations can be added without impacting performance of the network. Some of the disadvantages however would be that all the data that is being transferred over the network must pass through each workstation on the network, which can make it slower than a star topology. The entire network will also be impacted if one workstation shuts down. And it's important to note that the hardware needed to connect each workstation to the network is quite expensive. Now some key components of a ring network would be nodes, which are once again devices such as computers, servers, or network peripherals that are connected to the ring and that are responsible for sending, receiving, and processing data. And we have the ring, which is the circular communication pathway which is formed by connecting each node to its neighbor inside of a loop. And data packets travel around this ring. Now we also have something called multistation access unit. In some implementations, a multistation access unit is used to connect devices to the ring. It acts as hub to facilitate communication between devices. Ok, we got two more to cover, which are mesh topology and hybrid topology.`
  },
  {
    id: 'ztm-vid-12',
    moduleId: 3,
    lessonId: '3-vid-12',
    title: 'Lecture 12: Mesh Topology',
    description: "Mesh Topology: Full mesh vs partial mesh, redundant links, and high-availability design.",
    durationSeconds: 104,
    videoUrl: 'https://drive.google.com/file/d/1yhydf3qRLEutYPWAzY0PZYHAo3uSuSoY/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1yhydf3qRLEutYPWAzY0PZYHAo3uSuSoY/preview',
    language: 'English',
    learningObjectives: ["Calculate link formulas: n(n-1)/2 for full mesh.", "Identify critical infrastructure where mesh is required.", "Understand cost vs redundancy trade-offs."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 36 },
      { title: 'Practical Applications & Summary', timestampSeconds: 78 }
    ],
    checkpoints: [
      {
        id: 'chk-12-1',
        timestampSeconds: 46,
        title: 'Mesh Topology Concept Check',
        question: "In a Full Mesh network with 5 routers, how many dedicated direct physical links are required? (Formula: n(n-1)/2)",
        options: ["10 links", "5 links", "20 links", "25 links"],
        correctAnswer: 0,
        explanation: "Using the formula 5*(5-1)/2 = 10 physical point-to-point links.",
        points: 25
      },
      {
        id: 'chk-12-2',
        timestampSeconds: 88,
        title: 'Mesh Topology Advanced Checkpoint',
        question: "Why are Full Mesh topologies rarely deployed across hundreds of desktop PCs?",
        options: ["Cabling costs and interface port requirements become prohibitively high", "Mesh networks cannot transmit data", "Mesh topologies only work outdoors", "PCs reject redundant connections"],
        correctAnswer: 0,
        explanation: "While offering optimal redundancy, full mesh port and cabling complexity scales quadratically.",
        points: 25
      }
    ],
    transcript: `Mesh topology is a network configuration in which each device is directly connected to every other device creating an extensive web of interconnected links. Now there are two primary variations of mesh topology. We have full mesh and we have partial mesh. Now in a full mesh topology every device is connected to every other device on the network. This configuration results in a high degree of redundancy but also requires a significant number of connections, especially as the network grows. In a partial mesh topology devices are not connected to every other device but they do maintain selective connections based on their specific requirements. This reduces the complexity of connections while retaining redundancy. Now some advantages of mesh topology are high reliability, redundancy, scalability, fault tolerance and security. While the disadvantages are complexity and cost as well as bandwidth consumption since in a full mesh topology the numerous direct connections between devices can lead to increased bandwidth consumption. Now key components of a mesh topology are nodes, which are devices like computers, servers or networked peripherals which are interconnected with one another through direct links. And we have links which are physical or logical connections between devices such as wired or wireless connections. Alright one last topology to cover and that is hybrid topology. See you in the next lecture.`
  },
  {
    id: 'ztm-vid-13',
    moduleId: 3,
    lessonId: '3-vid-13',
    title: 'Lecture 13: Hybrid Topology',
    description: "Hybrid Topology: Combining star, mesh, and tree structures in enterprise networks.",
    durationSeconds: 171,
    videoUrl: 'https://drive.google.com/file/d/1LJpHqY-GRNdpgQ-t_e-VS2OQEp1MdD8I/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1LJpHqY-GRNdpgQ-t_e-VS2OQEp1MdD8I/preview',
    language: 'English',
    learningObjectives: ["Identify real-world hybrid combinations like Star-Bus and Star-Ring.", "Design scalable multi-tier enterprise layouts.", "Optimize cost and performance."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 59 },
      { title: 'Practical Applications & Summary', timestampSeconds: 128 }
    ],
    checkpoints: [
      {
        id: 'chk-13-1',
        timestampSeconds: 76,
        title: 'Hybrid Topology Concept Check',
        question: "What is a Hybrid Topology?",
        options: ["A network topology that integrates two or more different fundamental topologies", "A network that only connects hybrid electric cars", "A network without any cables or radio waves", "A network consisting of a single PC"],
        correctAnswer: 0,
        explanation: "Hybrid topologies combine two or more structures (such as star-wired switches connected across a mesh core).",
        points: 25
      },
      {
        id: 'chk-13-2',
        timestampSeconds: 145,
        title: 'Hybrid Topology Advanced Checkpoint',
        question: "Which common hybrid design features multiple star networks interconnected by a central backbone?",
        options: ["Star-Bus or Extended Star Topology", "Pure Ring Topology", "Point-to-Point serial link", "Ad-hoc peer group"],
        correctAnswer: 0,
        explanation: "Extended star topologies interconnect multiple access-layer star switches via high-speed distribution switches.",
        points: 25
      }
    ],
    transcript: `Okay, hybrid topology, can you guess what that is? Well, if you guessed that it is a mix of already existing topologies, you were 100 % right. A hybrid topology is a network configuration that combines two or more different network topologies into a single, integrated network. This allows organizations to harness the advantages of various topologies while mitigating their respective drawbacks. Now the choice of which topologies to combine depends on the specific needs and objectives of the network. Some key components of hybrid topology would include nodes, which are once again devices, computers, servers, printers, or network peripherals that are part of the network. And another key component would be the multiple topologies, which are actually the primary components of hybrid topology and they are just various network topologies that are integrated for network to work. Now common topologies combined in hybrid networks include star, bus, ring, and mesh. And some common combination types of hybrid topologies would include star -ring hybrid topology and star -bus hybrid topology. And let's also mention some of the advantages, which are that this type of topology combines the benefits of other types of topologies into one single network. This can of course be modified as per requirement, as it is extremely flexible and it is very reliable. Also important to note that it is easily scalable as hybrid networks are built in a fashion which enables easy integration of new hardware components. Now, even though that hybrid topologies are mostly used in larger networks and they handle a large volume of traffic, error detecting and troubleshooting are rather easy to do. However, the two main disadvantages of hybrid topologies would be cost of implementation and complexity since managing and maintaining a hybrid network can be complex as it involves dealing with multiple topologies and ensuring their seamless integration. And logically, the cost of implementing a hybrid network can be higher than using just a single topology due to the combination of different components needed. Alright, that would be about it regarding network topologies and in the next section we are going to talk about IP addresses, what different types of IP addresses are there, subnetting and we are also going to show some networking commands that you can run from your PC at home. See you in the next lecture.`
  },
  {
    id: 'ztm-vid-14',
    moduleId: 8,
    lessonId: '8-vid-14',
    title: 'Lecture 14: IP Addresses',
    description: "IPv4 Addressing: 32-bit dotted-decimal structure, octets, and address classes.",
    durationSeconds: 330,
    videoUrl: 'https://drive.google.com/file/d/1A117d61bvaXeQnaC-FMgAQ7zwd6ptbLq/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1A117d61bvaXeQnaC-FMgAQ7zwd6ptbLq/preview',
    language: 'English',
    learningObjectives: ["Understand 32-bit binary structure across 4 octets.", "Distinguish between Public and Private IPv4 addresses (RFC 1918).", "Identify Network and Host portions."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 115 },
      { title: 'Practical Applications & Summary', timestampSeconds: 247 }
    ],
    checkpoints: [
      {
        id: 'chk-14-1',
        timestampSeconds: 148,
        title: 'IP Addresses Concept Check',
        question: "What is the total number of binary bits in a standard IPv4 address?",
        options: ["32 bits", "64 bits", "128 bits", "16 bits"],
        correctAnswer: 0,
        explanation: "An IPv4 address consists of 32 bits arranged into four 8-bit octets separated by dots.",
        points: 25
      },
      {
        id: 'chk-14-2',
        timestampSeconds: 280,
        title: 'IP Addresses Advanced Checkpoint',
        question: "Which IPv4 address range is designated for private local networks according to RFC 1918?",
        options: ["192.168.0.0 to 192.168.255.255", "8.8.8.0 to 8.8.8.255", "1.1.1.0 to 1.1.1.255", "256.0.0.0 to 256.255.255.255"],
        correctAnswer: 0,
        explanation: "192.168.0.0/16, along with 10.0.0.0/8 and 172.16.0.0/12, are reserved private non-routable address spaces.",
        points: 25
      }
    ],
    transcript: `Alright, IP addresses. We already know by now that each device connected to the internet has its own IP address. Now, remember when we talked about MAC addresses and how they are unique? Well, we can't really say the same for the IP addresses. This is because we can divide IP addresses into local or private and global or public IP address. Now local or private IP addresses are something that you see inside of your network. They will only work within the network itself and they are not used to route traffic outside your network. Typically, your router will have both private and public IP, where private IP will be for inside the network while public IP will be used to route traffic through the internet. The private IP addresses are given to you by DHCP, which is Dynamic Host Configuration Protocol and they are not unique since they are the same in lots of networks or in lots of local area networks. There are 3 main types or 3 main ranges of private IPs that we should be familiar with and that is class A, class B and class C and you can take a look at their ranges right here on the presentation. Now you will most commonly encounter class C in home networks and this is the one with a range of 192 .168 .something .something. You can check for yourself right now to see which range does your device belong to inside of your network. If you are on Windows, open your command prompt and type ipconfig and if you are on Mac or Linux, open up your terminal and type ifconfig. Now we should also be familiar with subnet masks. A subnet mask is a 32 -bit value that is used to divide an IP address into two parts, the network address and the host address. It is used to determine which portion of the IP address represents the network and which portion represents the host. We have these 3 classes of subnet masks, class A, class B and class C and you might notice that same as IPs, subnet masks are split into 4 octets and each octet has 8 bits. The left part of the subnet mask is for the network while the right part is for the hosts. So for example, if we have 255 .255 .255, the left 24 bits are for the network while the right 8 bits will be for the host itself or for the hosts. Now it's also important that we are aware of different types of IP addresses besides just private and public IPs. You might have also heard about IPv4 and IPv6 addresses. The ones that we just talked about are IPv4 addresses. An IPv6 address, on the other hand, are in hexadecimal format and they are 128 -bit addresses. You can already figure that there are many many more IPv6 addresses than there are IPv4 addresses and that is exactly the reason as to why they were created. We were running out of IPv4 addresses so we needed a different way of IP mapping devices. First, 64 bits on the left side of the IPv6 address are for the network and other 64 bits are for the host. When it comes to IPv6 addresses, we have many different ranges of addresses but here are the main ones that you should know. We have public IPv6 addresses which can be used externally and these public addresses will start with 2001, 2002 or 2003. Now same way that IPv4 has local addresses, well so does the IPv6. These local IPv6 addresses start with FE80. We also have unique local IPv6 addresses and these start with FC00 or FD00. And also since an IPv6 address can be quite long, there is a method of simplifying IPv6 addresses by removing zeros. So here we have an example of IPv6 and we also have an example of how simplifying it with removing zeros would look like. As you can notice, we use the double column instead of all of these zeros but it is important to note that this can only be done once. We can only use the double column once. So if you for example have multiple blocks of zeros in an IP, we can exchange the first block with double column, but the second block we must write as column, zero column and not just double column. Ok, that would be the basics of IP addresses. We talked about private and public IP address and we also talked about IPv4 and IPv6 addresses. Now that we know that, in the next lecture let's talk about protocol which we mentioned earlier and that is DHCP.`
  },
  {
    id: 'ztm-vid-15',
    moduleId: 9,
    lessonId: '9-vid-15',
    title: 'Lecture 15: Subnetting',
    description: "Subnetting Fundamentals: Subnet masks, network prefixes (CIDR), and IP segmentation.",
    durationSeconds: 397,
    videoUrl: 'https://drive.google.com/file/d/1wmLOfAwGwG_URClurw0DbsO137WH3Aed/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1wmLOfAwGwG_URClurw0DbsO137WH3Aed/preview',
    language: 'English',
    learningObjectives: ["Calculate network IDs and broadcast addresses.", "Interpret slash notation (/24, /26, /30).", "Prevent broadcast domain congestion."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 138 },
      { title: 'Practical Applications & Summary', timestampSeconds: 297 }
    ],
    checkpoints: [
      {
        id: 'chk-15-1',
        timestampSeconds: 178,
        title: 'Subnetting Concept Check',
        question: "What is the primary role of a Subnet Mask?",
        options: ["To define which bits belong to the Network portion and which belong to the Host portion", "To encrypt emails", "To configure Wi-Fi passwords", "To speed up computer RAM"],
        correctAnswer: 0,
        explanation: "The subnet mask performs a bitwise AND operation to identify the host's subnet boundary.",
        points: 25
      },
      {
        id: 'chk-15-2',
        timestampSeconds: 337,
        title: 'Subnetting Advanced Checkpoint',
        question: "In a standard /24 subnet (255.255.255.0), how many usable host IP addresses are available?",
        options: ["254 usable hosts (256 - 2 reserved for Network ID and Broadcast)", "256 usable hosts", "128 usable hosts", "512 usable hosts"],
        correctAnswer: 0,
        explanation: "Formula 2^8 - 2 = 254 usable host addresses, with .0 reserved for Network ID and .255 for Broadcast.",
        points: 25
      }
    ],
    transcript: `Okay, let's quickly talk about subnetting and subnets. Now this can be confusing for beginners sometimes as it is considered a bit more advanced, however we will still mention it and explain it as best as we can. So what exactly is a subnet? A subnet can be defined as a logical subdivision of an IP network. Subnetting, on the other hand, is the process of dividing a network into two or more networks. There are many benefits of subnetting such as for example security and improving network performance, but how exactly is it done? Well, we talked about subnet mask in the previous lecture and remember that we mentioned terms such as network id and host id. And in the last lecture we showed subnet mask that looks something like this. So 255 .255 .255 .0 . Well, there is another way that this subnet mask can be written and it looks like this. Slash 24. And before you ask any questions I have a table ready that you can follow along to figure out the subnet mask notation. So the table looks like this. We have three rows which are subnet, host and subnet mask and we have several columns depending on how many subnets are there. So if there is for example two subnets inside of a network each of those subnets will have maximum of 128 hosts and the notation for those two subnets would be slash 25. And if for example we had 16 subnets there will be 16 hosts per subnet and the subnet mask notation would be slash 28. So let's say that we for example have a network id of 192 .168 .1 .0 .24. This would simply mean that this network has 256 hosts available. Now typically your home network will have this type of subnet mask if subnetting has not been done yet. So for example if we look at the previous table and let's say that we were given network id of 192 .168 .1 .0 .24 and we are required to create eight subnets from that id. We would choose the fourth option in the table which is eight subnets where each of those subnets would have 32 hosts and those eight subnets would have a subnet mask of slash 27. Let us look at that in a new table. So let us find out network id, subnet mask, host id range and number of usable hosts as well as broadcast id of the example that we mentioned. So let's say the example again. We are given the network id of 192 .168 .1 .0 .24 and we are required to create eight subnets from that network as well as filling each subnet information inside of this empty table that we see. So first of all we already said that each subnet mask will have slash 27 which we simply just read from the previous table. We could also read the amount of hosts which would be 32 for each subnet. The network id of the first subnet will be the same as our given network id which is 192 .168 .1 .0. However for the rest of the network ids we have to add additional 32 hosts each time. So for example the second network id will be 192 .168 .1 .32 the third network id will be 192 .168 .1 .64 and so on and so on up to the eighth network id which would be 192 .168 .1 .224. Okay so we got the network ids and we got the subnet masks of all eight subnets. Now to calculate the broadcast id we can use the equation of the next network's id last octet minus one. So just to make it clear the broadcast id for each subnet would look like this and we have the equation down below. You just take the next network's ids for example if we are taking a look at the third subnet which has the network id of 192 .168 .1 .64 its broadcast id would be the next network's id which is the fourth one which has the id of 192 .168 .1 .96 minus one and that results in third subnet's broadcast id being 192 .168 .1 .96 minus one which is 95. All right and we also need to fill in the host id range which is range between network id and broadcast id which for the first network would be 192 .168 .1 .1 up to 192 .168 .1 .30. For the second one it would be from 192 .168 .1 .33 minus 192 .168 .1 .62 and you can see for all the eight subnets how the range would look like. So it is written in the table right now. Now last thing that we want to fill in is the usable amount of hosts so don't confuse the amount of hosts with usable amount of hosts. We know that each subnet has 32 hosts we already saw that from the previous table but if we remove the network id and broadcast id we get that each subnet has 30 available hosts. The formula for calculating available hosts looks like this. So the total number of hosts in a subnet minus two and you can always read the total amounts of hosts in a subnet from the first table that we showed inside of the lecture. Okay this one might have been tougher than last lectures but make sure to re -watch it a couple of times if needed and I'm sure that you will get it. Nonetheless thank you for watching and I will see you in the next lecture.`
  },
  {
    id: 'ztm-vid-16',
    moduleId: 16,
    lessonId: '16-vid-16',
    title: 'Lecture 16: Common Networking Commands',
    description: "Essential Command Line Diagnostic Tools: ping, ipconfig, tracert, arp, and nslookup.",
    durationSeconds: 535,
    videoUrl: 'https://drive.google.com/file/d/1oz28Mc3GXLWXdblCJ40S3dJVjqT21hUv/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1oz28Mc3GXLWXdblCJ40S3dJVjqT21hUv/preview',
    language: 'English',
    learningObjectives: ["Verify IP settings with ipconfig /all.", "Test end-to-end latency with ping (ICMP).", "Trace gateway hops with tracert/traceroute."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 187 },
      { title: 'Practical Applications & Summary', timestampSeconds: 401 }
    ],
    checkpoints: [
      {
        id: 'chk-16-1',
        timestampSeconds: 240,
        title: 'Common Networking Commands Concept Check',
        question: "Which Windows command-line utility displays the computer's active IP address, subnet mask, and default gateway?",
        options: ["ipconfig", "format c:", "dir /s", "taskkill"],
        correctAnswer: 0,
        explanation: "Running 'ipconfig' (or 'ipconfig /all') displays complete network adapter configuration details.",
        points: 25
      },
      {
        id: 'chk-16-2',
        timestampSeconds: 454,
        title: 'Common Networking Commands Advanced Checkpoint',
        question: "What network protocol is used by the 'ping' command to verify reachability between two hosts?",
        options: ["ICMP (Internet Control Message Protocol)", "FTP", "SMTP", "POP3"],
        correctAnswer: 0,
        explanation: "Ping sends ICMP Echo Request packets and listens for ICMP Echo Replies to test connectivity.",
        points: 25
      }
    ],
    transcript: `Welcome back! Let us take a look at some of the basic networking commands that you can run on your Windows and Linux systems as well as on Mac computers. So I'm just going to show on Linux and on Windows because Linux and Mac commands are rather the same. The only difference is between the Windows command prompt and the Linux terminal. So whichever system you have, whether you have Mac or Linux or Windows, you want to open terminal or command prompt. So if you're on Linux and Mac, open terminal and if you're on Windows just open command prompt. And the first command that we want to take a look at is the ping command. Most of you are probably already familiar with it. To ping a device you simply just type ping and then the IP address or domain name. So for example I want to ping google .com. I just type it in and on Windows it will automatically perform 4 ping requests. While on Linux if I go here, ping google .com, it will ping as long as I let it run. So I need to stop this in order for it to stop pinging. You can see the difference. On Windows it does it 4 times and then stops automatically and here it will go forever until I ctrl -c in order to stop it. And down here we have the command results such as 16 packets transmitted, 16 received, there was 0 % packet loss and the time that it took for packets to arrive. So simply you can always use ping command to check network connectivity to a specified host or to a specified IP address. It works by sending ICMP echo request packets and it measures the round -trip time. Now the next command that I want to show you is called traceroute. Now traceroute shows the path that packets take to reach a destination. It displays the list of routers and different hops between your computer and the destination that you're trying to reach. So for example if I type traceroute, once again google .com, it should give me the exact path of hops that it took to reach google .com. So let's leave it for a second to run and here it is. It reaches the Google's IP which is this one in 11 hops and this is the time that it took to reach it. And these are the routers or different hops that it took to reach this particular IP address. Now the same command on Windows is not spelled exactly the same. So instead of typing traceroute like we did on Linux and Mac, we want to type tracert and then the actual destination that we want to get the hops for. So let's do once again google .com and let's see how many hops will it take from a Windows machine. And here it is. It shows 9 hops which reaches the same IP address which we saw on Linux right here. So that would be the traceroute command. Now the next important command that I want you to know is the ifconfig command. So let me just clear the screen and type ifconfig which is on Linux and Mac. It displays detailed information about your network interface including IP address, subnet mask and MAC or physical address. So here we have the local IP address of this Linux device. We have the subnet mask. We have the IPv6 address. We also know what IPv6 is. And we have the MAC address of this particular interface. Now on Windows machine the command is ipconfig. So it's not ifconfig, it's ipconfig. And it will give the exact same information. So down here we have the IP address as well as the IPv6 address and the subnet mask. The next important command which you might find useful is the arp command. Now we already mentioned before that arp protocol is a fundamental networking protocol that is used to map an IP address to a corresponding physical MAC address on a local network. To check the arp tables you can type the command arp -a. This will display the arp cache which maps IP addresses to MAC addresses on your local network. So I typed it incorrectly arp -a and here is the arp cache for this Windows machine. We can see the IP addresses and the respondent physical or MAC addresses. Now same goes on Linux except the command here is arp -n. So if I type arp -n for now it only manages to find the gateway or the router IP address which has this particular physical MAC address and this local IP address. Besides this we also have the command called nslookup. And nslookup is a tool that you usually use to query a DNS server to look up information about a host name or an IP address. So for example if you're wondering what is the IP of facebook .com for example you can use nslookup to get that result. So it will take a few seconds and down here it will give us the ipv4 address of facebook .com and you can do it vice versa. So for example if you copy this and type nslookup and paste the IP address here. So you don't get much information here except the name server and that's about it. But you will find yourself using this command quite a lot whenever you want to figure out an IP address of a certain domain. This command is quite useful. Now another command that you will use quite a lot if you end up in the networking or cyber security field is the netstat command. So if you type netstat nt this specific command will print all the active connections that this Linux machine currently has. Now since it doesn't have any active connections there is nothing being displayed here but if I was to open for example Firefox right here and run the command again. Now we have bunch of established and waiting connections. So you can even see what is the IP address and port being used on your local Linux machine as well as the foreign or destination IP address that we are connecting to and the port that we are also connecting to on that IP address. So you can see that once I open Firefox we got a bunch of results of port 443 and port 80 and you will learn in just a few lectures what these two ports are used for. Now on Windows machine you can also type nstat or netstat dash nt and it will print the exact same result. So here we can see the established connections and the ones that are in the close wait state. So whenever you are inspecting connections make sure to also watch the state of the connections because not all connections are active. Alright and the last command that I want to show you is the route command. So if you type route dash n this will show you the routing table on your system. So in my particular case it looks like this it gives us the gateway and gateway is simply my router's IP address which in this case is 192 .168 .1 .1 but using the route command will show you the routing table. Alright now these would be some of the simple networking commands which you can start using for whichever task that you might need them for. These are very useful, you will use them a lot in the networking field and you will get used to all of these commands and once you start using them you will also discover some other networking tools and some other less common options that you can use with the tools that we showed in this lecture. Nonetheless thank you for watching and I will see you in the next lecture.`
  },
  {
    id: 'ztm-vid-17',
    moduleId: 6,
    lessonId: '6-vid-17',
    title: 'Lecture 17: OSI (Open Systems Interconnection) Model',
    description: "The 7-Layer OSI Reference Model: Physical, Data Link, Network, Transport, Session, Presentation, Application.",
    durationSeconds: 199,
    videoUrl: 'https://drive.google.com/file/d/1PQXDRF2t3d6k6J8XzVPC-fXlXN47eB4F/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1PQXDRF2t3d6k6J8XzVPC-fXlXN47eB4F/preview',
    language: 'English',
    learningObjectives: ["List and define all 7 OSI reference layers.", "Understand data encapsulation and de-encapsulation.", "Map protocols to corresponding OSI layers."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 69 },
      { title: 'Practical Applications & Summary', timestampSeconds: 149 }
    ],
    checkpoints: [
      {
        id: 'chk-17-1',
        timestampSeconds: 89,
        title: 'OSI (Open Systems Interconnection) Model Concept Check',
        question: "Which OSI layer is directly responsible for logical IP addressing and routing packets across networks?",
        options: ["Layer 3 (Network Layer)", "Layer 1 (Physical Layer)", "Layer 5 (Session Layer)", "Layer 7 (Application Layer)"],
        correctAnswer: 0,
        explanation: "Layer 3 handles logical addressing (IPv4/IPv6) and best-path determination across routers.",
        points: 25
      },
      {
        id: 'chk-17-2',
        timestampSeconds: 169,
        title: 'OSI (Open Systems Interconnection) Model Advanced Checkpoint',
        question: "What Protocol Data Unit (PDU) exists at the Data Link layer (Layer 2)?",
        options: ["Frame", "Packet", "Segment", "Bits"],
        correctAnswer: 0,
        explanation: "Layer 2 encapsulates data into Frames containing source and destination MAC addresses.",
        points: 25
      }
    ],
    transcript: `Ok, so the OSI model stands for Open System Interconnection Model. This model is used to demonstrate or show how communication occurs between different devices on the network. It is considered to be a standard for how different computer systems communicate with each other. The OSI model consists of 7 layers. Each layer handles a specific job and communicates with the layers above and below itself. So let's discuss each layer a little bit. We have the physical layer. This layer includes physical equipment that is involved in the communication and data transfer. These are things such as cables and switches for example and this is the lowest layer since data here is divided into 1s and 0s or in other words in binary. Next one that we have is the data link layer. Now the data link layer is responsible for creating a reliable link between devices on a network. It deals with issues such as error detection and correction as well as the organization of data into smaller packets. The data link layer takes packets from the layer above which is network layer and breaks them into smaller pieces called frames. The next layer that we have is network layer and this layer is responsible for facilitating data transfer between two different networks. It deals with issues such as addressing and routing and is responsible for finding the best path for data to travel. When we talk about packets we typically refer to the network layer. Now above the network layer we have the transport layer. This layer is responsible for the end -to -end communication between two devices and it also ensures that data is delivered reliably and in correct order. It deals with issues such as error checking and flow control and it also breaks down data into smaller packets if necessary. Next we have the session layer and this layer is responsible for opening and closing and maintaining communication or connection between two devices. The time between when the communication is opened and closed is known as the session. This layer ensures that the session stays open long enough to transfer all the data being exchanged and then closes the session in order to avoid wasting resources. The sixth layer that we have is the presentation layer. This layer is responsible for converting data into a format that can be understood by the above layer or the application layer. It deals with issues such as data compression and encryption. And the last layer is so -called application layer. This is the topmost layer of the OSI model and it is responsible for providing a user interface to the network. It is the only layer that directly interacts with data from the user. You might have heard of application layer protocols such as for example HTTP or SMTP. Ok, now that we got this out of the way, let's go straight into network design and security.`
  },
  {
    id: 'ztm-vid-18',
    moduleId: 5,
    lessonId: '5-vid-18',
    title: 'Lecture 18: What Is a Protocol',
    description: "What is a Protocol: Communication rules, syntax, semantics, and standard RFC specifications.",
    durationSeconds: 129,
    videoUrl: 'https://drive.google.com/file/d/1ZTmV90RALPXHjfu31-13qoCWXKtosgqo/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1ZTmV90RALPXHjfu31-13qoCWXKtosgqo/preview',
    language: 'English',
    learningObjectives: ["Explain why protocols are necessary for communication.", "Identify open standard standards bodies (IETF, IEEE, ISO).", "Understand error checking and packet structure."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 45 },
      { title: 'Practical Applications & Summary', timestampSeconds: 96 }
    ],
    checkpoints: [
      {
        id: 'chk-18-1',
        timestampSeconds: 58,
        title: 'What Is a Protocol Concept Check',
        question: "In computer networking, what is a protocol?",
        options: ["An agreed-upon set of rules and standards for formatting and processing data", "A type of physical copper wire", "A computer brand", "A monitor resolution setting"],
        correctAnswer: 0,
        explanation: "Protocols define standard rules that enable diverse operating systems and devices to communicate seamlessly.",
        points: 25
      },
      {
        id: 'chk-18-2',
        timestampSeconds: 109,
        title: 'What Is a Protocol Advanced Checkpoint',
        question: "Which international organization is primarily responsible for publishing Internet RFC standards?",
        options: ["IETF (Internet Engineering Task Force)", "NASA", "US Postal Service", "Bluetooth SIG"],
        correctAnswer: 0,
        explanation: "The IETF develops open standards and publishes Request for Comments (RFC) specifications.",
        points: 25
      }
    ],
    transcript: `Alright, we discussed OSI model and we are in the section where we will dive into some of the most known networking protocols but before we do that, let us quickly define what exactly is a network protocol. Well, we can say like this. A network protocol is an established set of rules that determine how data is transmitted between different devices in the same network. It allows connected devices to communicate with each other regardless of any differences in their internal processes, structure or design. Networking protocols are also a reason why you are communicating with anyone online and for example it's also a reason why you are able to watch this course. There are many different protocols and all of them are used for different things. Some key characteristics that protocols have would be rules for data formatting and data transmission, addressing, routing, error handling and some even include security characteristics. Typically security is found in newer protocols as older ones weren't really focused on it before. Now some of the most common protocols and also the protocols that we will take a look at in the next few lectures would be IP which is considered the foundation of the internet and is responsible for addressing and routing data packets across network. We also have TCP and UDP which are referred to connection oriented and connectionless protocols. We also got HTTP which is protocol used for transferring webpages and other resources over the world wide web and we got other protocols such as FTP, SSH, DNS which we will also discuss shortly. But nonetheless this was just an introduction lecture where we defined what exactly is a network protocol and now let's dive deeper into most known protocols out there. See you in the next lecture.`
  },
  {
    id: 'ztm-vid-19',
    moduleId: 6,
    lessonId: '6-vid-19',
    title: 'Lecture 19: TCP/IP Protocol Suite',
    description: "The TCP/IP Model: The 4-layer architectural internet suite compared to the theoretical OSI model.",
    durationSeconds: 274,
    videoUrl: 'https://drive.google.com/file/d/106AJGs6qRO-MLEFYheYnI3w02QLH0Iii/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/106AJGs6qRO-MLEFYheYnI3w02QLH0Iii/preview',
    language: 'English',
    learningObjectives: ["Map Application, Transport, Internet, and Network Access layers.", "Understand TCP three-way handshake (SYN, SYN-ACK, ACK).", "Contrast TCP connection-oriented vs UDP connectionless transport."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 95 },
      { title: 'Practical Applications & Summary', timestampSeconds: 205 }
    ],
    checkpoints: [
      {
        id: 'chk-19-1',
        timestampSeconds: 123,
        title: 'TCP/IP Protocol Suite Concept Check',
        question: "What are the 4 layers of the operational TCP/IP protocol suite?",
        options: ["Application, Transport, Internet, Network Access", "Physical, Mac, Windows, Linux", "Hardware, Software, Firmware, User", "LAN, WAN, MAN, PAN"],
        correctAnswer: 0,
        explanation: "The TCP/IP suite condenses network communication into Application, Transport, Internet, and Network Access layers.",
        points: 25
      },
      {
        id: 'chk-19-2',
        timestampSeconds: 232,
        title: 'TCP/IP Protocol Suite Advanced Checkpoint',
        question: "What mechanism does TCP use to establish a reliable connection before transmitting data?",
        options: ["Three-Way Handshake (SYN, SYN-ACK, ACK)", "UDP Broadcast Shout", "DNS Query", "ARP Resolution"],
        correctAnswer: 0,
        explanation: "TCP initializes reliable data transmission through a synchronized three-way handshake.",
        points: 25
      }
    ],
    transcript: `Let us first talk about TCP IP. Now what is that? Well TCP IP stands for Transmission Control Protocol slash Internet Protocol and is a suite of communication protocols used to interconnect network devices on the Internet. Now TCP IP specifies how data is exchanged over the Internet by providing end -to -end communications that identify how it should be broken into packets, how it should be addressed, transmitted, routed and received at the destination. TCP IP requires little central management and it is designed to make networks reliable with the ability to recover automatically from failure of any device on the network. Now the two main protocols in the IP suite serve specific functions. TCP defines how applications can create channels of communication across a network and TCP also handles message segmentation into smaller packets and their reassembly at the destination to ensure data integrity and proper ordering. IP on the other hand defines how to address and route each packet to make sure it reaches the right destination. Each gateway computer on the network checks this IP packet to determine where to forward the message. So overall it is important to note that TCP and IP work together as a part of TCP IP suite to enable communication over the Internet. Now while TCP manages the communication between applications and ensures data reliability, IP handles the addressing and routing of individual packets to ensure they reach the correct destination. But how does it work exactly? Well TCP IP uses the client -server model of communication in which a user or a client or a machine is provided a service like for example sending a webpage by another computer or a server in the network. TCP IP follows a layered architecture which helps organize and standardize the various networking protocols and functions required for communication on the Internet. That layered architecture actually consists of four primary layers which are application layer which is the topmost layer, it is responsible for providing network services directly to user applications, it also includes protocols and services like HTTP, FTP, SMTP, POP3 and DNS which enables applications to interact with the network. We got transport layer and the transport layer is responsible for end -to -end communication and data flow control and two of the most well -known transport layer protocols are TCP or Transmission Control Protocol which provides reliable connection -oriented communication, it ensures once again data integrity, sequencing and error recovery. It's used for applications that require data to be delivered accurately and in the correct order, such as for example web browsing and email. And we also got User Datagram Protocol or UDP which is a connectionless lightweight protocol, it provides faster, best effort communication without the guarantee of reliability provided by TCP. Now UDP is often used for real -time applications like video streaming and online gaming. Next up we got the network layer also called the Internet layer which deals with packets and connects independent networks to transfer the packets across network boundaries. And last we have the physical layer also known as the network interface layer or data link layer which consists of protocols that operate on a link, which is the network component that interconnects nodes or hosts in the network. Now a protocol in this lowest layer would for example be Ethernet for local area networks. Alright those would be some basic stuff that you should know about TCP IP structure. Always make sure to be familiar with the OSI model and the TCP IP model. Now that we got this out of the way, let us talk about some specific protocols starting with HTTP in the next lecture.`
  },
  {
    id: 'ztm-vid-20',
    moduleId: 11,
    lessonId: '11-vid-20',
    title: 'Lecture 20: HTTP & HTTPS Web Protocols',
    description: "HTTP & HTTPS: World Wide Web protocols, ports 80/443, SSL/TLS encryption, and web requests.",
    durationSeconds: 222,
    videoUrl: 'https://drive.google.com/file/d/1DZ0OCvcZ9tv3O0-1bSNPP2a9NsOdzjEb/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1DZ0OCvcZ9tv3O0-1bSNPP2a9NsOdzjEb/preview',
    language: 'English',
    learningObjectives: ["Explain client-server HTTP request/response methods (GET, POST).", "Understand how HTTPS encrypts traffic via TLS.", "Recognize standard default web server port numbers."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 77 },
      { title: 'Practical Applications & Summary', timestampSeconds: 166 }
    ],
    checkpoints: [
      {
        id: 'chk-20-1',
        timestampSeconds: 99,
        title: 'HTTP & HTTPS Web Protocols Concept Check',
        question: "What is the primary security advantage of HTTPS over standard HTTP?",
        options: ["HTTPS encrypts transmitted data using TLS/SSL to prevent eavesdropping", "HTTPS eliminates computer viruses", "HTTPS makes websites load with zero electricity", "HTTPS removes the need for web browsers"],
        correctAnswer: 0,
        explanation: "HTTPS (port 443) provides cryptographic encryption and server authentication to protect data in transit.",
        points: 25
      },
      {
        id: 'chk-20-2',
        timestampSeconds: 188,
        title: 'HTTP & HTTPS Web Protocols Advanced Checkpoint',
        question: "What default port number is used for unencrypted HTTP web traffic?",
        options: ["Port 80", "Port 22", "Port 53", "Port 25"],
        correctAnswer: 0,
        explanation: "Standard unencrypted HTTP traffic operates on TCP port 80.",
        points: 25
      }
    ],
    transcript: `HTTP is the foundation of data communication on the World Wide Web. It is a stateless, application -layer protocol that governs the transfer of data and resources such as webpages between a client, typically a web browser, and a web server. Now, HTTP stands for Hypertext Transfer Protocol. Most information that is sent over the internet, including website content and API calls, uses the HTTP protocol. There are two main kinds of HTTP messages. There are requests and responses. So let's define what are requests and what are responses. Now HTTP requests are generated by a user's browser as the user interacts with web properties. For example, if a user clicks on a hyperlink, the browser will send a series of HTTP GET requests for the content that appears on that page. These HTTP requests all go to either an origin server or proxy caching server and that server will generate an HTTP response. HTTP responses are simply just answers to HTTP requests. This response contains the requested content, which would be HTML code, images, or data, along with status information, headers, and other details. Now one thing to note is that HTTP by default uses port 80. It is unencrypted, which means that it operates over plain text and that it is stateless, meaning each request -response pair is independent. The server does not retain any information about past requests from the same client. But if you are wondering how is traffic being unencrypted and in plain text secure, well it isn't. It isn't secure at all. That is why we have HTTPS. Now HTTPS is HTTP with encryption and verification. The only difference between these two is that HTTPS uses TLS or SSL to encrypt normal HTTP requests and responses and to digitally sign those requests and responses. As a result, HTTPS is far more secure than HTTP. A website that uses HTTP has HTTP in its URL, while a website that uses HTTPS has HTTPS in its URL. Now HTTPS also uses port 443, which is another important thing to remember and many of your social media websites or banking websites will be using HTTPS. At least they should be. If they are not, well then there is a security issue. So these would be some of the basic things regarding HTTP and HTTPS. The most important thing to take away from this is that HTTP is unencrypted and HTTPS is encrypted as well as secure, while HTTP is not secure and it is data being transferred in plain text, which can easily be readable by an attacker. Also HTTP uses port 80 and HTTPS uses port 443. Now I encourage you to research more about these two protocols. They are important and you want to know more about them, so feel free to research about HTTP and HTTPS on your own.`
  },
  {
    id: 'ztm-vid-21',
    moduleId: 11,
    lessonId: '11-vid-21',
    title: 'Lecture 21: File Transfer Protocol (FTP)',
    description: "File Transfer Protocol (FTP): File transfer mechanisms, ports 20/21, SFTP, and client usage.",
    durationSeconds: 225,
    videoUrl: 'https://drive.google.com/file/d/1FWUoOewDdSgEwqt91xRAIndYO6jLw9bq/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1FWUoOewDdSgEwqt91xRAIndYO6jLw9bq/preview',
    language: 'English',
    learningObjectives: ["Understand FTP control and data channels.", "Identify plain-text vulnerabilities in legacy FTP.", "Compare FTP with secure alternatives like SFTP."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 78 },
      { title: 'Practical Applications & Summary', timestampSeconds: 168 }
    ],
    checkpoints: [
      {
        id: 'chk-21-1',
        timestampSeconds: 101,
        title: 'File Transfer Protocol (FTP) Concept Check',
        question: "Which default port is used for FTP command/control connection initiation?",
        options: ["Port 21", "Port 80", "Port 443", "Port 110"],
        correctAnswer: 0,
        explanation: "FTP uses TCP port 21 for listening to command connections and port 20 for active data transfers.",
        points: 25
      },
      {
        id: 'chk-21-2',
        timestampSeconds: 191,
        title: 'File Transfer Protocol (FTP) Advanced Checkpoint',
        question: "Why is SFTP (SSH File Transfer Protocol) strongly preferred over traditional plain FTP?",
        options: ["SFTP encrypts passwords and file contents over SSH", "SFTP only runs on mobile phones", "SFTP does not require a hard disk", "SFTP cannot upload files"],
        correctAnswer: 0,
        explanation: "Traditional FTP transmits credentials in clear text; SFTP encrypts authentication and payloads over SSH port 22.",
        points: 25
      }
    ],
    transcript: `FTP, or File Transfer Protocol, is a standard network protocol used for the transfer of files from one host to another over a TCP -based network, such as the Internet. Now, FTP works by opening two connections that link the computers trying to communicate with one another. One connection is designated for the commands and replies that get sent between the two clients and the other channel handles the transfer of data. Now, the protocol provides a way to list directories, upload files to the server, as well as download files from the server. It is widely used for tasks such as website maintenance, file distribution, and remote server administration. FTP interactions typically involve two key components. Client and client software is used to initiate connections to the FTP server, issue commands and transfer files, and common FTP clients include FileZilla, WinSCP, and command -line tools like FTP on Unix -like systems. And we also have the FTP server, which has the FTP software that runs on a remote machine and handles client connections, interprets commands, and manages file access. Now, popular FTP server software includes ProFTPD, VSFTPD, and FileZilla server. Besides the key components, which are client and server, FTP also has two main modes. We have active mode. In active mode, the client initiates the connection. For data transfer, the server connects back to the client to send or receive data. It's also important to note that active mode can encounter issues with firewalls and network address translation devices. The passive mode, however, is when the server initiates the data connection by listening on a specific port. The client connects to the server's port to send or receive data. And passive mode is more firewall -friendly and is often the preferred choice for most modern FTP connections. Now, even though FTP is a widely known protocol and it exists for quite a long time, unfortunately, FTP transmits data in plain text, which poses security risks. To address this concern, several secure FTP variants have been developed, such as FTPS, which stands for FTP Secure, and FTPS adds SSL and TLS encryption to FTP, which secures data transmission. It can operate in two modes, which are explicit and implicit. Now, we also have SFTP, which is SSH File Transfer Protocol, and SFTP is a subsystem of SSH and provides secure file transfer over SSH connections. It is not, however, related to traditional FTP and FTPS. Now, despite its age, FTP remains a widely used protocol, especially in scenarios where simple file transfers are needed, however, security concerns have led to the adoption of these more secure protocols like SFTP and FTPS in situations where data privacy and protection are necessary. Now, in summary, FTP is a fundamental protocol for file transfer on computer networks and its secure variants have evolved to address security concerns. All the users and administrators should choose the appropriate FTP variant based on their security requirements and network environment.`
  },
  {
    id: 'ztm-vid-22',
    moduleId: 11,
    lessonId: '11-vid-22',
    title: 'Lecture 22: Domain Name System (DNS)',
    description: "Domain Name System (DNS): The Internet's phonebook, hostname resolution, and hierarchy.",
    durationSeconds: 389,
    videoUrl: 'https://drive.google.com/file/d/1lYettiDmJgieYlf0O7Kj-DL9UPWBlJNV/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1lYettiDmJgieYlf0O7Kj-DL9UPWBlJNV/preview',
    language: 'English',
    learningObjectives: ["Explain how DNS resolves domain names (e.g. elohim.academy) into IP addresses.", "Understand Root, TLD (.com, .org), and Authoritative nameservers.", "Identify port 53 UDP/TCP."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 136 },
      { title: 'Practical Applications & Summary', timestampSeconds: 291 }
    ],
    checkpoints: [
      {
        id: 'chk-22-1',
        timestampSeconds: 175,
        title: 'Domain Name System (DNS) Concept Check',
        question: "What is the primary role of the Domain Name System (DNS)?",
        options: ["Translating human-readable domain names into computer IP addresses", "Allocating RAM memory to software applications", "Encrypting passwords stored in browsers", "Physically splicing copper Ethernet cables"],
        correctAnswer: 0,
        explanation: "DNS translates easy-to-remember domain names into machine-readable IP addresses like 198.51.100.4.",
        points: 25
      },
      {
        id: 'chk-22-2',
        timestampSeconds: 330,
        title: 'Domain Name System (DNS) Advanced Checkpoint',
        question: "On which default port number does DNS typically listen for queries?",
        options: ["Port 53", "Port 80", "Port 21", "Port 25"],
        correctAnswer: 0,
        explanation: "Standard DNS queries operate over UDP port 53 (and TCP port 53 for zone transfers/large responses).",
        points: 25
      }
    ],
    transcript: `Welcome back, DNS. Most of you have heard about DNS, right? It stands for Domain Name System and it is crucial component in your day -to -day website browsing. The most simple explanation of DNS is that it maps domain names to IP addresses. So for example, without DNS, you would have to manually type IP address of each website that you visit, instead of the actual domains. So instead of typing facebook .com in your browser, you would have to type 31 .13 .84 .36 for example. Ok, you get the point. Now DNS has several records and we should be familiar with all of them. We have A records, which are IPv4 addresses or IPv4 hosts. We have the AAAA or WADA records, which are IPv6 hosts. A CNAME or a canonical name is a type of DNS record that is used to create an alias for another domain or subdomain. We have MX records and a DNS Mail Exchange MX record directs email to a mail server. A DNS SRV record specifies a port within a server for certain services. And we have SPF records, which are TXT files that DNS uses to stop the unwanted email traffic and to check if the email truly came from the domain from which it says it came. And we also have DMARC record, which is also a TXT file used by ISP to stop unwanted or phishing emails. Ok, so we know which DNS records exist, but how exactly does the whole process of finding an IP of a domain exactly work? Well, let's draw it here. As you can see, it is not a straightforward process. So let's go from the beginning. Let's say device A wants to search for a domain. First thing that's being checked are something called DNS cache. Now DNS cache will typically store recently searched domains and their results. It does so for faster response next time that you search for that exact domain. If DNS cache is empty, it will check inside the hosts file. Now hosts file is a file where you can write entries for certain domains and this can be to either have quicker response time or in case you do not want someone else to know about that entry, you can write it inside the hosts file because that file is stored on a host machine. In case both DNS cache and hosts files are empty, then the request is sent to the DNS server. When a DNS server is unable to resolve a host name using its own cache and its own files, it will typically forward the request to other DNS servers that are higher in the hierarchy of the domain name system. This process is called recursion. If the result is found, it will typically get stored inside DNS cache for the next use and if it's not found, the request will fail and you will not load the webpage. Okay so that is how searching for a domain and getting the webpage back exactly works. But this is a security course, right? So let's also focus on DNS security. Let's start off by mentioning most common attack on DNS and that is DNS poisoning. DNS poisoning is an attack where for certain domain, incorrect IP address is given which can lead to a fake website. Now poisoning can be done by injecting the record for that domain into any of the steps that we talked about on the previous slide. You can have DNS cache poisoning when the malicious record is injected in the DNS cache which is first in device checks once searching for a domain. So when that happens, even if you type the correct domain in the browser search bar, you will be led to the fake webpage because that's what your DNS cache entry has. You could also poison the hosts file, however in this case if DNS cache has entry, then you won't even get to checking the hosts file so you will still load the correct webpage. If DNS cache does not have that entry, then the hosts file poisoning will work and you will once again go to the fake website. Now besides DNS poisoning, DNS can be a target of several other attacks which are DNS hijacking, DDoS attacks or DNS amplification. Now that we know which attacks exist, we can conclude that DNS is not that secure on its own, right? Well to increase our security, we can use DNSSEC. And DNSSEC strengthens authentication in DNS using digital signatures based on public key cryptography. Each DNS record is digitally signed which creates something called RR signature record that can prevent certain attacks since it provides some type of integrity for the records and the results that you get. Now DNS creates the RR signature record for each host. And another DNS security feature that you can have is something called DNS SYNCHROL. Now DNS SYNCHROL can provide false information to the attacker or it can forward the malicious requests to the honeypot which will notify the IT team and keep the network safe. DNS SYNCHROL can also be used if you want to block certain types of content within the network which can be done by leading the request for a certain domain to a non -existent IP address resulting in request fail. So generally DNS SYNCHROL is used to block both unwanted traffic and malicious traffic. Alright that would be about it regarding DNS, make sure to remember how DNS works as well as what DNS records are and types of DNS attacks. And be familiar with the security solutions that we talked about when it comes to DNS. Now in the next lecture let's talk a little bit about IP addresses.`
  },
  {
    id: 'ztm-vid-23',
    moduleId: 11,
    lessonId: '11-vid-23',
    title: 'Lecture 23: Secure Shell (SSH)',
    description: "Secure Shell (SSH): Encrypted remote terminal administration, port 22, and key authentication.",
    durationSeconds: 146,
    videoUrl: 'https://drive.google.com/file/d/1FUfPVKEAUWJwUIbDgh2L4RgxvcKk_q8a/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1FUfPVKEAUWJwUIbDgh2L4RgxvcKk_q8a/preview',
    language: 'English',
    learningObjectives: ["Explain encrypted command-line management over port 22.", "Contrast SSH with insecure Telnet (port 23).", "Understand public-private key authentication."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 51 },
      { title: 'Practical Applications & Summary', timestampSeconds: 109 }
    ],
    checkpoints: [
      {
        id: 'chk-23-1',
        timestampSeconds: 65,
        title: 'Secure Shell (SSH) Concept Check',
        question: "Which protocol does SSH securely replace for remote command-line terminal management?",
        options: ["Insecure Telnet (port 23)", "HTTP", "DHCP", "ARP"],
        correctAnswer: 0,
        explanation: "SSH replaced legacy Telnet, which transmitted administrative usernames and passwords unencrypted across the wire.",
        points: 25
      },
      {
        id: 'chk-23-2',
        timestampSeconds: 124,
        title: 'Secure Shell (SSH) Advanced Checkpoint',
        question: "What default port number is reserved for SSH encrypted server connections?",
        options: ["Port 22", "Port 8080", "Port 443", "Port 123"],
        correctAnswer: 0,
        explanation: "SSH listens on TCP port 22 by default.",
        points: 25
      }
    ],
    transcript: `Alright, SSH, which stands for Secure Shell, is a widely used network protocol that provides a secure way to access and manage remote servers and devices over an unsecured network. Now it was developed in 1990s as a replacement for less secure remote access protocols like Telnet. In the meantime, SSH has become an integral part of the modern computing landscape, offering strong encryption and authentication mechanisms to protect data and communication. Some of the key characteristics of SSH would include things like authentication, since SSH employs a robust authentication system to verify the identity of users and hosts. Typically users are required to provide a username and password or, for added security, an SSH key pair. SSH keys consist of a public key, which is stored on the server, and a private key, which is stored on the client. This asymmetric key -based authentication is considered highly secure and less vulnerable to brute -force attacks. Secure communication is another good characteristic of SSH, since SSH establishes secure communication channels between the client and server. This allows for not only remote shell access, which is command -line interface access, but also secure file transfers and tunneling for other network services like web browsing and database access. Port forwarding and tunneling are valuable features that enable the secure use of various applications over an SSH connection. And last characteristic that we want to talk about is portability. SSH is available for various operating systems, including Linux, macOS, Windows, and more. This cross -platform support makes it a versatile choice for administrators and developers working with different systems. Some of the use cases of SSH would be to have secure shell sessions, tunneling, secure file transfers, which is with SFTP and SCP, and remote server administration. Alright, those would be some of the basic things that you want to know about SSH.`
  },
  {
    id: 'ztm-vid-24',
    moduleId: 11,
    lessonId: '11-vid-24',
    title: 'Lecture 24: Other Common Network Protocols',
    description: "Other Common Network Protocols: DHCP, ICMP, ARP, SMTP, POP3, and IMAP.",
    durationSeconds: 159,
    videoUrl: 'https://drive.google.com/file/d/1lJYXnbbNYtGMomp0e1egu75Z1KdyUCT1/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1lJYXnbbNYtGMomp0e1egu75Z1KdyUCT1/preview',
    language: 'English',
    learningObjectives: ["Understand automated IP assignment via DHCP DORA.", "Explain Layer 2 MAC resolution via ARP.", "Identify email protocols (SMTP, IMAP, POP3)."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 55 },
      { title: 'Practical Applications & Summary', timestampSeconds: 119 }
    ],
    checkpoints: [
      {
        id: 'chk-24-1',
        timestampSeconds: 71,
        title: 'Other Common Network Protocols Concept Check',
        question: "What is the primary purpose of the Dynamic Host Configuration Protocol (DHCP)?",
        options: ["Automatically assigning IP addresses, subnet masks, and gateways to clients", "Translating domain names into MAC addresses", "Compressing video streams", "Formatting physical hard drives"],
        correctAnswer: 0,
        explanation: "DHCP automates network configuration, dynamically leasing IP addresses to connecting devices.",
        points: 25
      },
      {
        id: 'chk-24-2',
        timestampSeconds: 135,
        title: 'Other Common Network Protocols Advanced Checkpoint',
        question: "What protocol resolves an known IPv4 address into its corresponding physical MAC address on a LAN?",
        options: ["Address Resolution Protocol (ARP)", "FTP", "SNMP", "NTP"],
        correctAnswer: 0,
        explanation: "ARP broadcasts queries on the local subnet to map known IP addresses to target hardware MAC addresses.",
        points: 25
      }
    ],
    transcript: `So, we discussed most common networking protocols that you should know the basics for, such as HTTP, FTP, SSH, DNS, TCP and UDP, as well as we discussed about OSI model and TCPIP model. Now, in this lecture, we will just mention some other protocols out there, which you might encounter or hear about, so we won't really be diving into the details about these protocols like we did with others. Okay, so besides the protocols that we already talked about, here are the ones that we should also remember . We have SMTP, which is Simple Mail Transfer Protocol, and SMTP is used for sending and receiving email messages between email servers. It handles the sending of outgoing emails from the sender's email client to the recipient's email server. We also have POP3, which is an email retrieval protocol that allows users to download their email from a mail server to their local devices. It is commonly used to retrieve emails and store them on the client's site. And IMAP is another email protocol for retrieving and managing email messages. Now, unlike POP3, IMAP allows users to view and manage email messages on the server without downloading them, which makes it suitable for multi -device email access. Besides these protocols for emails, we have NTP, which is Network Time Protocol, and NTP is utilized to synchronize the time on computer systems within a network. Accurate time synchronization is crucial for various network functions and security measures. ICMP, or Internet Control Message Protocol, is responsible for error reporting and diagnostics in IP networks. It is commonly used with a tool that we already talked about, which is the ping command, which tests network connectivity. Alright, that would be enough about protocols, so now we know what exactly computers do over the network and how do they achieve things, whether that being loading a webpage or connecting to a different computer, or transferring files and downloading emails. It is all being done with different protocols. Now there are a bunch of other protocols besides the ones that we talked about in this section, so feel free to research more about different protocols out there. Now that we got that out of the way, let us see a new update as to how the network functions.`
  },
  {
    id: 'ztm-vid-25',
    moduleId: 13,
    lessonId: '13-vid-25',
    title: 'Lecture 25: Understanding a Simple Network - Part 3',
    description: "Simple network analysis Part 3: Switch MAC learning table updates, VLANs, and broadcast domains.",
    durationSeconds: 133,
    videoUrl: 'https://drive.google.com/file/d/1ixbfw0Xgh1s20GFOTdrGysZE3TfG3Gzp/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1ixbfw0Xgh1s20GFOTdrGysZE3TfG3Gzp/preview',
    language: 'English',
    learningObjectives: ["Observe how switches populate their CAM / MAC address tables.", "Understand broadcast frame forwarding.", "Differentiate collision domains from broadcast domains."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 46 },
      { title: 'Practical Applications & Summary', timestampSeconds: 99 }
    ],
    checkpoints: [
      {
        id: 'chk-25-1',
        timestampSeconds: 59,
        title: 'Understanding a Simple Network - Part 3 Concept Check',
        question: "How does a network switch learn which MAC address is attached to which physical port?",
        options: ["By inspecting the Source MAC address of incoming frames on that port", "By querying a central cloud server", "By running a port scan on the host", "By asking the default router"],
        correctAnswer: 0,
        explanation: "When a frame arrives, the switch examines its Source MAC address and binds it to the ingress port in its MAC table.",
        points: 25
      },
      {
        id: 'chk-25-2',
        timestampSeconds: 113,
        title: 'Understanding a Simple Network - Part 3 Advanced Checkpoint',
        question: "What does a switch do when it receives a frame addressed to a destination MAC address not in its MAC table?",
        options: ["Floods the frame out all ports except the receiving port (Unknown Unicast Flooding)", "Drops the frame immediately", "Powers down the switch", "Sends an alert to the user's phone"],
        correctAnswer: 0,
        explanation: "The switch floods unknown unicast frames out all other ports in that broadcast domain to find the recipient.",
        points: 25
      }
    ],
    transcript: `Ok, so here we are with our previous update of a network, we already have this simple network with computers, routers, switches and a server and we already know that each of these devices have their own IP and MAC address. But before we didn't have the whole map, we didn't know how exactly these devices communicate or how do they exchange information. Now we know that they do so with the help of protocols. So each of these devices do their tasks with the help of protocols. For example, let's say that device A wants to load a webpage which is hosted on the server, this will be done as you already know, with the help of HTTP or HTTPS as well as DNS protocol if the web server is not in our network. But in this case, the web server is in our network, so we could access it with its local IP address and load the webpage. We can also imagine that device B wants to for example enter and manage command line shell from device A. Now how could it do that? Well with the help of SSH for example. So we get the full picture now, we know what common devices are inside of a normal network, we know how they are identified, which is with their IP and MAC addresses, and now we know how do they do their tasks, which is with the help of various different protocols. This is a basic understanding of how a network works. But that was the point of this mini -course, right? To get the absolute beginners to understand how a network works in a simple way. But one thing is missing, that we still haven't discussed and that is network security. We now know how network works and how devices inside a network communicate, but we shouldn't leave this security aspect out, especially because I'm mainly a security instructor. So in the next section, let us briefly discuss about different types of network threats and protection mechanisms.`
  },
  {
    id: 'ztm-vid-26',
    moduleId: 17,
    lessonId: '17-vid-26',
    title: 'Lecture 26: Types Of Network Threats',
    description: "Introduction to Network Security: Threat vectors, malware, phishing, DoS/DDoS, and Man-in-the-Middle.",
    durationSeconds: 255,
    videoUrl: 'https://drive.google.com/file/d/1Veytkx3r9glogIhmkcYRmaLU3DBSBl2S/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1Veytkx3r9glogIhmkcYRmaLU3DBSBl2S/preview',
    language: 'English',
    learningObjectives: ["Identify major cyber threats affecting enterprise networks.", "Understand Denial of Service (DoS) attacks.", "Learn basic network hardening and defense-in-depth."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 89 },
      { title: 'Practical Applications & Summary', timestampSeconds: 191 }
    ],
    checkpoints: [
      {
        id: 'chk-26-1',
        timestampSeconds: 114,
        title: 'Types Of Network Threats Concept Check',
        question: "What is a Distributed Denial of Service (DDoS) attack?",
        options: ["Flooding a target server with traffic from many distributed compromised systems to overwhelm it", "Stealing a physical laptop from an office", "A computer monitor failing to turn on", "Assigning an IP address via DHCP"],
        correctAnswer: 0,
        explanation: "A DDoS attack leverages a botnet of infected computers to exhaust target bandwidth and server resources.",
        points: 25
      },
      {
        id: 'chk-26-2',
        timestampSeconds: 216,
        title: 'Types Of Network Threats Advanced Checkpoint',
        question: "What type of attack involves an adversary secretly intercepting and possibly altering communication between two hosts?",
        options: ["Man-in-the-Middle (MitM) Attack", "Buffer Overflow", "Power Outage", "Port Duplex Mismatch"],
        correctAnswer: 0,
        explanation: "In a MitM attack, the attacker positions themselves between participants to eavesdrop or modify traffic.",
        points: 25
      }
    ],
    transcript: `Welcome back, now that we got a full picture of how network looks like and how it works, it is time we talk about another important aspect which is network security. Now before network security was not considered and that is why we have lots of old protocols which are now vulnerable to various different attacks. Remember when we talked about HTTP and HTTPS? Do you remember what was the difference between these two? Well, HTTP is unencrypted or simply put it is traffic being transferred in plain text. This is a security issue as let's say for example you have a website that you want to log into with your account. If the website uses HTTP and you input your username and password, that traffic including your username and password will be transferred in plain text. This is vulnerable to the attack called Man -in -the -Middle attack or MITM which is one of the most common network attacks out there. It is when the attacker intercepts the connection between devices on the network so that all the traffic goes through the attacker's machine. Logically, if the traffic is going through the attacker's machine in plain text, well then the attacker can simply read your username and password and gain access to your account on that website. The attacker performs this type of the attack by performing something called ARP spoofing. We mentioned before what ARP protocol is. ARP stands for Address Resolution Protocol and it is used for IP to MAC address resolution. The attacker essentially sends ARP response to all the devices on the network telling them that he is the router and sending them his own IP address. This response tricks other devices on the network to then forward their packets to the attacker thinking that the attacker is the real router. The attacker once receiving packets from other devices then forwards those packets to the real router and establishes a Man -in -the -Middle connection like that. HTTPS prevents this as it makes the traffic encrypted, therefore useless for the attacker as the attacker cannot read them even if the connection is intercepted. Now another common network attack that you most likely have heard about are DDoS or Distributed Denial of Service attacks. DDoS attacks floods a network or website with a massive volume of traffic, overwhelming the resources and causing it to become unavailable to legitimate users. Attackers often use botnets to launch these attacks and what a botnet is is simply a number of devices infected by the attacker which are then used for various different attacks including launching DDoS attacks. These devices are also called zombies. Now DDoS attacks can also be used on various different services to make them unreachable or unusable which is simply done by just flooding the traffic and making it slow to the point of it crashing. Another threat on a network besides the two that we already mentioned can be a malware or a worm. Now malware is typically used to infect an endpoint device such as a laptop or PC but these programs can also be designed to first infiltrate a network and then infect device on that specific network. Worms are self -replicating malware that can spread across network without user interaction. They can consume network resources and deliver payloads such as viruses or other malware. Now these would be the most common threats on a network. Of course there are others but this isn't a security course, we just wanted to be introduced with most common attacks that can happen. In the next lecture we will discuss the most basic methods that you can use to protect yourself against these type of the attacks. See you in the next lecture.`
  },
  {
    id: 'ztm-vid-27',
    moduleId: 17,
    lessonId: '17-vid-27',
    title: 'Lecture 27: Windows Firewall & Host Defense',
    description: "Host Defense & Windows Firewall: Stateful packet inspection, ingress/egress filtering, and rules.",
    durationSeconds: 506,
    videoUrl: 'https://drive.google.com/file/d/1-r0RaB8uDt1aGMKRUaUPAtiJIPhV7ql6/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1-r0RaB8uDt1aGMKRUaUPAtiJIPhV7ql6/preview',
    language: 'English',
    learningObjectives: ["Understand host-based vs network-based firewalls.", "Configure inbound and outbound traffic rules.", "Inspect blocked connections and port filters."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 177 },
      { title: 'Practical Applications & Summary', timestampSeconds: 379 }
    ],
    checkpoints: [
      {
        id: 'chk-27-1',
        timestampSeconds: 227,
        title: 'Windows Firewall & Host Defense Concept Check',
        question: "What is the primary function of a network or host firewall?",
        options: ["Monitoring and controlling incoming and outgoing network traffic based on security rules", "Speeding up CPU clock frequencies", "Creating physical RJ45 cables", "Automatically deleting old files"],
        correctAnswer: 0,
        explanation: "Firewalls enforce access control lists, permitting authorized packets while blocking unauthorized attempts.",
        points: 25
      },
      {
        id: 'chk-27-2',
        timestampSeconds: 430,
        title: 'Windows Firewall & Host Defense Advanced Checkpoint',
        question: "What is an Inbound Rule in Windows Firewall?",
        options: ["A rule controlling network traffic trying to connect into your computer from the outside", "A rule controlling which mouse you plug in", "A rule that regulates monitor brightness", "A rule that formats the hard drive"],
        correctAnswer: 0,
        explanation: "Inbound rules inspect and filter unsolicited incoming connections reaching local listening ports.",
        points: 25
      }
    ],
    transcript: `Ok, let's talk about protection mechanisms against different network attacks. So there are two main types of security protection mechanisms that every machine should have, and that is antivirus software and firewall enabled. Now in this lecture we are going to take a look at simple firewall configuration in Windows as well as Windows Defender and how it works. Ok, so to open the Windows Firewall we can navigate right here and type Windows Defender Firewall. We should have this option available right here and if I click on it, it should open the firewall settings and here they are. Let me just enlarge this a little bit so we can see everything better. And here are the firewall settings. So to enter the advanced settings we want to click on this option right here. And this will require administrator password. I don't personally have administrator password enabled here, so it automatically opened this firewall settings, but for you, you might need to input the admin password first. Once you do that, this window will open up and here we have the default Windows Firewall. And we already mentioned before that firewalls can be used to set up filters or rules that are used to filter certain traffic. Here we can see that we have two types of rules which are inbound and outbound rules. Now inbound rules are for the incoming connections, while outbound rules are for the connections going from our machine. Now by default, inbound connections are blocked on a regular Windows PC, while outbound connections are allowed. And we can see that by double clicking on Windows Defender Firewall right here and clicking on the profile settings. So if I click Windows Defender Firewall properties, it will open this small window where I will see 3 different profiles, which are domain profile, private profile and public profile. Now domain profile, it says right here, is behavior for when a computer is connected to its corporate domain. Private profile is behavior for when a computer is connected to a private network location. And public profile is behavior for when a computer is connected to a public network location. And here we can see the inbound and outbound settings for all 3 profiles. We can see by default inbound connections are all blocked and outbound or outgoing connections are all allowed. This is something that you can change if you wish, but these are the default settings. Now if we go back right here, where we can once again see our inbound and outbound rules, this is the place where you want to set up your filters and rules. In a real world, administrators would customize the profiles using rules and filters so that they can work with user apps or other types of software. For example, an administrator or user may choose to add a rule to accommodate a program, to open a port or protocol or allow a predefined type of traffic. Let's see how we can set our own rules. So if we click for example on inbound rules, we can click on this option that says new rule. It will open this window where we will have different types of settings or different types of steps that we have to go through for our rule to start working. So the first thing is what type of rule would you want to create. Is it for a program? Is it for a port? Is it predefined or a custom rule? So let's say that we want to make a rule for a port. We want to set a rule that controls connections for a TCP or UDP port. We click on here, click on next, we choose whether the port is TCP. So for example, let's say the port is indeed TCP and instead of setting all local ports, which will affect all the ports, we want to specify single port and in this particular case, let's say it's port 7777. We click on next and here we decide what we want to do with the rule. Do we want to allow the connection? Do we want to allow the connection if it's secure? And here we can customize this rule. Or do we want to block all the connections on this port? Let's say we want to block the connection. We click on next. We click on which profile does this apply. So you can apply it only on public profiles or on public networks or you can apply it to all three or just pick whichever one you want. So for this specific example, let's say that I want to apply this rule for all three domains. I click on next and here I input the name. Let's say the name is test123. Of course, you would not have named it like this in a real world, but just for the purposes of this example, I'll name it test123 and I'll click on finish. And here is my rule. Test123, blocking the traffic, all profiles, it is enabled. And here it says, if we scroll, which type of action it is. It is block type of action. We want to block the traffic, any program, any local address and any remote address. All right. So that would be it about the basic rule configuration in the Windows Firewall. You can play around with this a little bit and create new rules. But next thing that I want to show you, which is also inside the Windows system, is Windows Defender. Here it is, Windows Security. And both of these programs that we showed, including Windows Firewall and Windows Defender, are useful for protection against the threats that we mentioned in the last lecture. So Worms and Malwares, Windows Firewall and Windows Defender, both are useful at protecting against both of them. Also, some types of exploits can also be stopped by Windows Defender. And you can filter different traffic with the Windows Firewall, as we already saw. So you can only filter the traffic that you want to see. Now Windows Defender, on the other hand, is a lot simpler. So we just click on virus and threat protection. And here you can scan your system for any malware or virus that is currently on your machine. You have different scan options down here. So we have quick scan, we have full scan, custom scan and Microsoft Defender antivirus scan. And all their descriptions are down below. The quick scan lasts about 10 to 15 minutes, while full scan can be hours and hours long, depending on the amount of files that you have on your system. You also have account protection. You have firewall network protection, which we already talked about. You have app and browser protection. Here is also the exploit protection, which I mentioned a few seconds ago. Device security, device performance and health. And that would be pretty much about it. Also down here you have protection histories. So if you have previous Defender scans, which found something, it should be displayed right here. And any potential security breaches or security concerns will be displayed right here. So it is rather simple to use. You just click on virus threat protection and you scan the device for potential threats. All right. So these two will help a lot to mitigate some of the threats that we talked about and some of the most common network attacks. So once again, thank you for watching. And I will see you in the next lecture, which is last lecture, where we put together the final image of our simple network. See you in the next lecture.`
  },
  {
    id: 'ztm-vid-28',
    moduleId: 17,
    lessonId: '17-vid-28',
    title: 'Lecture 28: Understanding a Simple Network - Part 4',
    description: "Network Synthesis & Course Review Part 4: End-to-end packet journey, security recap, and career paths.",
    durationSeconds: 69,
    videoUrl: 'https://drive.google.com/file/d/1r13iQobAQ_qBXYvq0NgQcoAVvfRBQ_wf/preview',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    sourceAttribution: 'Introduction to Networking for Cybersecurity and Network (ZeroToMastery)',
    sourceUrl: 'https://drive.google.com/file/d/1r13iQobAQ_qBXYvq0NgQcoAVvfRBQ_wf/preview',
    language: 'English',
    learningObjectives: ["Trace a packet's complete journey from browser click to server response.", "Review core foundational networking competencies.", "Explore networking and cybersecurity technician careers."],
    chapters: [
      { title: 'Introduction & Core Concepts', timestampSeconds: 0 },
      { title: 'Detailed Technical Breakdown', timestampSeconds: 24 },
      { title: 'Practical Applications & Summary', timestampSeconds: 51 }
    ],
    checkpoints: [
      {
        id: 'chk-28-1',
        timestampSeconds: 31,
        title: 'Understanding a Simple Network - Part 4 Concept Check',
        question: "When you type a URL into a browser, which protocol is queried first before any TCP connection can be established?",
        options: ["DNS (to resolve the domain name to an IP address)", "FTP", "SMTP", "SSH"],
        correctAnswer: 0,
        explanation: "The operating system first queries DNS to obtain the server's numerical IP address before initiating the TCP handshake.",
        points: 25
      },
      {
        id: 'chk-28-2',
        timestampSeconds: 58,
        title: 'Understanding a Simple Network - Part 4 Advanced Checkpoint',
        question: "Which foundational certification validates beginner-to-associate computer networking competencies worldwide?",
        options: ["Cisco CCNA / Network+ Certification", "Commercial Pilot License", "Driver License", "Electrician Apprentice License"],
        correctAnswer: 0,
        explanation: "Industry certifications like Cisco Certified Network Associate (CCNA) validate core networking engineering skills.",
        points: 25
      }
    ],
    transcript: `And here it is, the complete picture of our basic network. We talked about everything, from which types of devices are common to be found in the network such as for example routers and switches, we also mentioned that to identify a device in a network we use MAC addresses and local IP addresses, we also talked about different communication protocols, which could be for example running a webpage and using HTTP and HTTPS to browse the content on that webpage, or a protocol such as SSH, which can be used to open a secure shell on a different device and remote control it. And at the end, we mentioned some of the security mechanisms that these devices have such as for example antiviruses for malware and worms and firewalls for filtering certain type of traffic. Ok, awesome, if you have any questions which might be regarding this content that we covered or something else which you are interested in, feel free to ask so and I will happily respond. Thank you for watching and I will see you in some future course.`
  },
];

export function getVideoLessonById(id: string): VideoLesson | undefined {
  return allVideoLessons.find(v => v.id === id);
}

export function getVideoLessonsForModule(moduleId: number): VideoLesson[] {
  return allVideoLessons.filter(v => v.moduleId === moduleId);
}
