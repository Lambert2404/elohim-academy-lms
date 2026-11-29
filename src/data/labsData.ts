import type { PracticalLab } from '../types/lab';

export const allLabs: PracticalLab[] = [
  {
    id: 1,
    title: 'Lab 01: Network Device Roles & Topology Layout',
    moduleNumber: 1,
    difficulty: 'Beginner',
    estimatedMinutes: 20,
    learningObjectives: [
      'Identify and differentiate End Devices (PC, Laptop, Server) from Intermediary Devices (Switch, Router).',
      'Drag and place networking devices onto the virtual simulation workspace.',
      'Explore device hardware interface ports and physical specifications.'
    ],
    requiredDevices: ['1x PC', '1x Laptop', '1x 24-Port Switch', '1x Router', '1x Server'],
    scenario: 'Elohim Academy is establishing a new computer networking laboratory. As the junior network technician, your first assignment is to stage the workspace canvas with the essential hardware components required for the academy network architecture.',
    addressingTable: [
      { device: 'PC-1', interfaceName: 'FastEthernet0', ipAddress: 'Unconfigured', subnetMask: 'Unconfigured' },
      { device: 'Server-1', interfaceName: 'FastEthernet0', ipAddress: 'Unconfigured', subnetMask: 'Unconfigured' },
      { device: 'Switch-1', interfaceName: 'VLAN1', ipAddress: 'Unconfigured', subnetMask: 'Unconfigured' },
      { device: 'Router-1', interfaceName: 'GigabitEthernet0/0', ipAddress: 'Unconfigured', subnetMask: 'Unconfigured' }
    ],
    targetTopologyDescription: 'A workspace containing at least one End Device (PC or Laptop), one Layer 2 Switch, one Router, and one Server.',
    tasks: [
      { id: 'lab1-task1', title: 'Place an End Device', description: 'Drag and drop a PC or Laptop from the Device Palette onto the workspace.', points: 25, completed: false },
      { id: 'lab1-task2', title: 'Place a Network Switch', description: 'Drag and drop a 24-Port Switch onto the workspace.', points: 25, completed: false },
      { id: 'lab1-task3', title: 'Place a Gateway Router', description: 'Drag and drop a Router or Wireless Router onto the workspace.', points: 25, completed: false },
      { id: 'lab1-task4', title: 'Place an Application Server', description: 'Drag and drop a Server onto the workspace.', points: 25, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Open the Device Palette',
        instructions: [
          'Locate the Device Palette on the left side of the simulator.',
          'Review the available categories: End Devices, Switching, Routing, and Servers.'
        ]
      },
      {
        step: 2,
        title: 'Add Devices to the Canvas',
        instructions: [
          'Click and drag a "PC" onto the left side of the canvas.',
          'Click and drag a "Switch" into the center of the canvas.',
          'Click and drag a "Router" to the right of the switch.',
          'Click and drag a "Server" above the switch.'
        ]
      },
      {
        step: 3,
        title: 'Inspect Device Interfaces',
        instructions: [
          'Click on any placed device to open its Device Configuration Drawer.',
          'Observe the hardware MAC address and interface port names.'
        ]
      }
    ],
    hints: {
      'lab1-task1': [
        { level: 1, label: 'General Direction', content: 'Look at the Device Palette under End Devices.' },
        { level: 2, label: 'Configuration Area', content: 'Drag either a PC or a Laptop icon onto the workspace grid.' },
        { level: 3, label: 'Specific Solution', content: 'Click the PC item in the left palette and drop it anywhere on the canvas.' }
      ],
      'lab1-task2': [
        { level: 1, label: 'General Direction', content: 'Switches connect local devices together.' },
        { level: 2, label: 'Configuration Area', content: 'Select the Switch device from the Intermediary section of the palette.' },
        { level: 3, label: 'Specific Solution', content: 'Drag the Switch onto the workspace.' }
      ],
      'lab1-task3': [
        { level: 1, label: 'General Direction', content: 'Routers connect different networks.' },
        { level: 2, label: 'Configuration Area', content: 'Select the Router device from the palette.' },
        { level: 3, label: 'Specific Solution', content: 'Drag the Router onto the workspace.' }
      ],
      'lab1-task4': [
        { level: 1, label: 'General Direction', content: 'Servers host centralized network applications.' },
        { level: 2, label: 'Configuration Area', content: 'Select the Server device from the palette.' },
        { level: 3, label: 'Specific Solution', content: 'Drag the Server onto the canvas.' }
      ]
    },
    troubleshootingChallenge: {
      scenario: 'A technician accidentally places only End Devices and wonders why they cannot connect them in a star topology.',
      symptom: 'No central intermediary switch exists to attach cables from multiple hosts.',
      resolution: 'Add an Ethernet Switch to act as the central hub of the star topology.'
    }
  },
  {
    id: 2,
    title: 'Lab 02: Building a Two-Computer Peer Network',
    moduleNumber: 3,
    difficulty: 'Beginner',
    estimatedMinutes: 25,
    learningObjectives: [
      'Connect two computer hosts directly using a virtual Ethernet cable.',
      'Configure static IPv4 addresses within the same subnet on both computers.',
      'Verify Layer 3 bidirectional connectivity using the simulated ping command.'
    ],
    requiredDevices: ['2x PC (PC1, PC2)'],
    scenario: 'Two research faculty members at Elohim Academy need to directly share large research data files between two computers in an isolated room with no existing network switch.',
    addressingTable: [
      { device: 'PC1', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.10', subnetMask: '255.255.255.0' },
      { device: 'PC2', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.20', subnetMask: '255.255.255.0' }
    ],
    targetTopologyDescription: 'PC1 connected directly to PC2 via an Ethernet cable with static IPs 192.168.1.10 and 192.168.1.20.',
    tasks: [
      { id: 'lab2-task1', title: 'Place Two Computers', description: 'Place PC1 and PC2 on the canvas.', points: 25, completed: false },
      { id: 'lab2-task2', title: 'Cable the Computers Directly', description: 'Connect an Ethernet cable from PC1 to PC2.', points: 25, completed: false },
      { id: 'lab2-task3', title: 'Configure Static IPv4 Addresses', description: 'Assign 192.168.1.10/24 to PC1 and 192.168.1.20/24 to PC2.', points: 25, completed: false },
      { id: 'lab2-task4', title: 'Test Connectivity with Ping', description: 'Open PC1 terminal and ping PC2 (192.168.1.20).', points: 25, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Place Two PCs',
        instructions: ['Drag PC1 and PC2 onto the workspace canvas.']
      },
      {
        step: 2,
        title: 'Cable the Computers',
        instructions: [
          'Click the "Connect Cable" tool or drag from the connection port on PC1 to PC2.',
          'Verify that the cable line appears cyan between both devices.'
        ]
      },
      {
        step: 3,
        title: 'Configure IP Settings on PC1',
        instructions: [
          'Click PC1 to open its Configuration Panel.',
          'Select "Static IP" mode.',
          'Enter IPv4 Address: 192.168.1.10',
          'Enter Subnet Mask: 255.255.255.0',
          'Click "Save Configuration".'
        ]
      },
      {
        step: 4,
        title: 'Configure IP Settings on PC2',
        instructions: [
          'Click PC2 to open its Configuration Panel.',
          'Enter IPv4 Address: 192.168.1.20',
          'Enter Subnet Mask: 255.255.255.0',
          'Click "Save Configuration".'
        ]
      },
      {
        step: 5,
        title: 'Verify via Terminal',
        instructions: [
          'On PC1, click "Open Terminal".',
          'Run "ipconfig" to verify the address.',
          'Run "ping 192.168.1.20" to test connectivity.'
        ],
        terminalCommands: ['ipconfig', 'ping 192.168.1.20']
      }
    ],
    hints: {
      'lab2-task1': [
        { level: 1, label: 'General Direction', content: 'You need two PC devices on the workspace.' },
        { level: 2, label: 'Configuration Area', content: 'Drag two PCs from the palette.' },
        { level: 3, label: 'Specific Solution', content: 'Ensure PC1 and PC2 are both placed on the canvas.' }
      ],
      'lab2-task2': [
        { level: 1, label: 'General Direction', content: 'Use the cable tool to link the two computers.' },
        { level: 2, label: 'Configuration Area', content: 'Connect PC1 port to PC2 port.' },
        { level: 3, label: 'Specific Solution', content: 'Click Connect Cable and link PC1 directly to PC2.' }
      ],
      'lab2-task3': [
        { level: 1, label: 'General Direction', content: 'Both computers must be on subnet 192.168.1.0/24.' },
        { level: 2, label: 'Configuration Area', content: 'Open PC1 config (192.168.1.10) and PC2 config (192.168.1.20).' },
        { level: 3, label: 'Specific Solution', content: 'Set PC1: 192.168.1.10 / 255.255.255.0; PC2: 192.168.1.20 / 255.255.255.0.' }
      ],
      'lab2-task4': [
        { level: 1, label: 'General Direction', content: 'Test network reachability.' },
        { level: 2, label: 'Configuration Area', content: 'Open the Terminal on PC1.' },
        { level: 3, label: 'Specific Solution', content: 'Type "ping 192.168.1.20" and press Enter.' }
      ]
    },
    troubleshootingChallenge: {
      scenario: 'PC1 is configured with 192.168.1.10/24, but PC2 is accidentally configured with 192.168.2.20/24. Ping reports "Destination host unreachable".',
      symptom: 'The two hosts reside on different subnets (192.168.1.0 vs 192.168.2.0) without a router.',
      resolution: 'Change PC2\'s IP address to 192.168.1.20 so both reside on the same 192.168.1.0/24 subnet.'
    }
  },
  {
    id: 3,
    title: 'Lab 03: Connecting Multiple Hosts with a Switch',
    moduleNumber: 4,
    difficulty: 'Beginner',
    estimatedMinutes: 25,
    learningObjectives: [
      'Assemble a central Star topology using an Ethernet Switch.',
      'Connect multiple host computers to switch access ports.',
      'Verify that all hosts can communicate through the central switch.'
    ],
    requiredDevices: ['1x Switch', '3x PC (PC1, PC2, PC3)'],
    scenario: 'The admissions office at Elohim Academy is adding three staff workstations to a dedicated department switch.',
    addressingTable: [
      { device: 'PC1', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.11', subnetMask: '255.255.255.0' },
      { device: 'PC2', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.12', subnetMask: '255.255.255.0' },
      { device: 'PC3', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.13', subnetMask: '255.255.255.0' }
    ],
    targetTopologyDescription: 'Three PCs connected to individual ports of a central Switch.',
    tasks: [
      { id: 'lab3-task1', title: 'Place Central Switch', description: 'Place a Network Switch on the canvas.', points: 30, completed: false },
      { id: 'lab3-task2', title: 'Connect Workstations to Switch', description: 'Connect at least two computers to the Switch using Ethernet cables.', points: 40, completed: false },
      { id: 'lab3-task3', title: 'Verify Switch Communication', description: 'Ensure computers have valid IPs and verify communication through the switch.', points: 30, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Add Switch and Workstations',
        instructions: ['Drag a Switch and 2-3 PCs onto the workspace canvas.']
      },
      {
        step: 2,
        title: 'Connect Cables to Switch Ports',
        instructions: [
          'Connect PC1 to Switch Port Fa0/1.',
          'Connect PC2 to Switch Port Fa0/2.',
          'Connect PC3 to Switch Port Fa0/3.'
        ]
      },
      {
        step: 3,
        title: 'Assign IP Addresses',
        instructions: [
          'Configure PC1 with 192.168.1.11 / 255.255.255.0',
          'Configure PC2 with 192.168.1.12 / 255.255.255.0',
          'Configure PC3 with 192.168.1.13 / 255.255.255.0'
        ]
      },
      {
        step: 4,
        title: 'Verify via Ping',
        instructions: ['From PC1 terminal, ping PC2 and PC3.'],
        terminalCommands: ['ping 192.168.1.12', 'ping 192.168.1.13']
      }
    ],
    hints: {
      'lab3-task1': [
        { level: 1, label: 'General Direction', content: 'Add a switch to the canvas.' },
        { level: 2, label: 'Configuration Area', content: 'Look at the Intermediary devices in the palette.' },
        { level: 3, label: 'Specific Solution', content: 'Drag a Switch onto the canvas.' }
      ],
      'lab3-task2': [
        { level: 1, label: 'General Direction', content: 'Run cables between each PC and the Switch.' },
        { level: 2, label: 'Configuration Area', content: 'Use the cable tool to link each PC to the Switch.' },
        { level: 3, label: 'Specific Solution', content: 'Connect PC1 to Switch and PC2 to Switch.' }
      ],
      'lab3-task3': [
        { level: 1, label: 'General Direction', content: 'Check IP addresses and ping.' },
        { level: 2, label: 'Configuration Area', content: 'Set IPs in the 192.168.1.0/24 subnet on both PCs.' },
        { level: 3, label: 'Specific Solution', content: 'Configure PC1 (192.168.1.11) and PC2 (192.168.1.12) and ping from PC1.' }
      ]
    }
  },
  {
    id: 4,
    title: 'Lab 04: Switch MAC Address Learning in Action',
    moduleNumber: 7,
    difficulty: 'Beginner',
    estimatedMinutes: 25,
    learningObjectives: [
      'Observe an empty switch MAC address table before traffic is generated.',
      'Generate unicast frames using ping to trigger MAC address learning.',
      'Inspect the populated MAC address table mapping physical ports to MAC addresses.'
    ],
    requiredDevices: ['1x Switch', '2x PC (PC1, PC2)'],
    scenario: 'Investigate how an Ethernet switch dynamically learns Layer 2 hardware addresses on its ports when traffic passes through.',
    addressingTable: [
      { device: 'PC1', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.10', subnetMask: '255.255.255.0' },
      { device: 'PC2', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.20', subnetMask: '255.255.255.0' }
    ],
    targetTopologyDescription: 'PC1 and PC2 cabled through a switch, with ping traffic sent to populate the switch MAC table.',
    tasks: [
      { id: 'lab4-task1', title: 'Verify Switch Topology', description: 'Ensure Switch is connected to at least two PCs.', points: 50, completed: false },
      { id: 'lab4-task2', title: 'Trigger MAC Learning', description: 'Run ping between PCs to populate the switch MAC address table.', points: 50, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Check Empty MAC Table',
        instructions: [
          'Click the Switch to open its device panel.',
          'Notice that its MAC Address Table may be initially empty before any host transmits.'
        ]
      },
      {
        step: 2,
        title: 'Generate Frame Traffic',
        instructions: [
          'Open PC1 terminal.',
          'Ping PC2 at 192.168.1.20.'
        ],
        terminalCommands: ['ping 192.168.1.20']
      },
      {
        step: 3,
        title: 'Inspect Learned MACs',
        instructions: [
          'Click the Switch again.',
          'View the updated MAC Address Table: observe PC1 and PC2 MAC addresses mapped to their respective ports!'
        ]
      }
    ],
    hints: {
      'lab4-task1': [
        { level: 1, label: 'General Direction', content: 'A switch and two PCs must be connected.' },
        { level: 2, label: 'Configuration Area', content: 'Connect PC1 and PC2 to switch ports.' },
        { level: 3, label: 'Specific Solution', content: 'Cable PC1 to Switch, and PC2 to Switch.' }
      ],
      'lab4-task2': [
        { level: 1, label: 'General Direction', content: 'Generate traffic across the switch.' },
        { level: 2, label: 'Configuration Area', content: 'Open PC1 terminal and ping PC2.' },
        { level: 3, label: 'Specific Solution', content: 'Execute "ping 192.168.1.20" on PC1.' }
      ]
    }
  },
  {
    id: 5,
    title: 'Lab 05: Static IPv4 Addressing & Host Configuration',
    moduleNumber: 8,
    difficulty: 'Beginner',
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure precise static IPv4 addressing according to an engineering addressing table.',
      'Configure subnet masks in dotted decimal format.',
      'Verify host address assignment using the ipconfig /all command.'
    ],
    requiredDevices: ['2x PC (PC1, PC2)'],
    scenario: 'Configure engineering workstations according to Elohim Academy\'s IP addressing plan for the 192.168.10.0/24 subnet.',
    addressingTable: [
      { device: 'PC1', interfaceName: 'FastEthernet0', ipAddress: '192.168.10.10', subnetMask: '255.255.255.0' },
      { device: 'PC2', interfaceName: 'FastEthernet0', ipAddress: '192.168.10.20', subnetMask: '255.255.255.0' }
    ],
    targetTopologyDescription: 'PC1 (192.168.10.10) and PC2 (192.168.10.20) cabled together.',
    tasks: [
      { id: 'lab5-task1', title: 'Configure PC1 Static IP', description: 'Set PC1 IPv4 to 192.168.10.10 / 255.255.255.0.', points: 35, completed: false },
      { id: 'lab5-task2', title: 'Configure PC2 Static IP', description: 'Set PC2 IPv4 to 192.168.10.20 / 255.255.255.0.', points: 35, completed: false },
      { id: 'lab5-task3', title: 'Verify End-to-End Ping', description: 'Ping PC2 from PC1 to verify Layer 3 communication.', points: 30, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Configure PC1',
        instructions: [
          'Click PC1, enter IP: 192.168.10.10, Mask: 255.255.255.0.',
          'Save configuration.'
        ]
      },
      {
        step: 2,
        title: 'Configure PC2',
        instructions: [
          'Click PC2, enter IP: 192.168.10.20, Mask: 255.255.255.0.',
          'Save configuration.'
        ]
      },
      {
        step: 3,
        title: 'Test and Verify',
        instructions: ['From PC1 terminal, ping 192.168.10.20.'],
        terminalCommands: ['ipconfig', 'ping 192.168.10.20']
      }
    ],
    hints: {
      'lab5-task1': [
        { level: 1, label: 'General Direction', content: 'Open PC1 configuration.' },
        { level: 2, label: 'Configuration Area', content: 'Enter the exact IP from the addressing table.' },
        { level: 3, label: 'Specific Solution', content: 'Set PC1 IP to 192.168.10.10 and Subnet Mask to 255.255.255.0.' }
      ],
      'lab5-task2': [
        { level: 1, label: 'General Direction', content: 'Open PC2 configuration.' },
        { level: 2, label: 'Configuration Area', content: 'Enter the exact IP from the addressing table.' },
        { level: 3, label: 'Specific Solution', content: 'Set PC2 IP to 192.168.10.20 and Subnet Mask to 255.255.255.0.' }
      ],
      'lab5-task3': [
        { level: 1, label: 'General Direction', content: 'Connect PC1 and PC2 and test ping.' },
        { level: 2, label: 'Configuration Area', content: 'Open PC1 terminal.' },
        { level: 3, label: 'Specific Solution', content: 'Type "ping 192.168.10.20" in PC1 terminal.' }
      ]
    }
  },
  {
    id: 6,
    title: 'Lab 06: Configuring a Default Gateway',
    moduleNumber: 9,
    difficulty: 'Beginner',
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure the LAN interface IP address on a Router.',
      'Configure the Default Gateway address on client workstations.',
      'Understand how hosts send traffic destined for external networks to their default gateway.'
    ],
    requiredDevices: ['1x Router', '1x PC'],
    scenario: 'Connect a student workstation to the campus gateway router to enable access to external networks.',
    addressingTable: [
      { device: 'Router1', interfaceName: 'GigabitEthernet0/0', ipAddress: '192.168.1.1', subnetMask: '255.255.255.0' },
      { device: 'PC1', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.50', subnetMask: '255.255.255.0', defaultGateway: '192.168.1.1' }
    ],
    targetTopologyDescription: 'PC1 connected to Router1, with PC1 Default Gateway set to Router1 IP.',
    tasks: [
      { id: 'lab6-task1', title: 'Configure Router LAN IP', description: 'Configure Router LAN interface with 192.168.1.1 / 255.255.255.0.', points: 35, completed: false },
      { id: 'lab6-task2', title: 'Configure PC Default Gateway', description: 'Configure PC1 Default Gateway to point to 192.168.1.1.', points: 35, completed: false },
      { id: 'lab6-task3', title: 'Test Gateway Reachability', description: 'Ping the Default Gateway (192.168.1.1) from PC1.', points: 30, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Configure Router Gateway IP',
        instructions: [
          'Click Router1 to open configuration.',
          'Set LAN IP: 192.168.1.1, Mask: 255.255.255.0.',
          'Save configuration.'
        ]
      },
      {
        step: 2,
        title: 'Configure PC1 with Gateway',
        instructions: [
          'Click PC1.',
          'Set IP: 192.168.1.50, Mask: 255.255.255.0.',
          'Set Default Gateway: 192.168.1.1.',
          'Save configuration.'
        ]
      },
      {
        step: 3,
        title: 'Ping Gateway',
        instructions: ['From PC1 terminal, run ping 192.168.1.1.'],
        terminalCommands: ['ping 192.168.1.1']
      }
    ],
    hints: {
      'lab6-task1': [
        { level: 1, label: 'General Direction', content: 'Configure the router interface.' },
        { level: 2, label: 'Configuration Area', content: 'Click Router and enter the IP address.' },
        { level: 3, label: 'Specific Solution', content: 'Set Router IP to 192.168.1.1 with mask 255.255.255.0.' }
      ],
      'lab6-task2': [
        { level: 1, label: 'General Direction', content: 'Set the gateway field on PC1.' },
        { level: 2, label: 'Configuration Area', content: 'The gateway must match the router\'s LAN IP.' },
        { level: 3, label: 'Specific Solution', content: 'Set PC1 Default Gateway to 192.168.1.1.' }
      ],
      'lab6-task3': [
        { level: 1, label: 'General Direction', content: 'Test ping to the gateway.' },
        { level: 2, label: 'Configuration Area', content: 'Open PC1 terminal.' },
        { level: 3, label: 'Specific Solution', content: 'Execute "ping 192.168.1.1" on PC1.' }
      ]
    }
  },
  {
    id: 7,
    title: 'Lab 07: Testing Connectivity with ICMP Ping',
    moduleNumber: 10,
    difficulty: 'Beginner',
    estimatedMinutes: 20,
    learningObjectives: [
      'Master the simulated ping command syntax and diagnostic output.',
      'Understand ICMP Echo Request and Echo Reply mechanics.',
      'Diagnose packet loss, latency, and TTL values.'
    ],
    requiredDevices: ['2x PC (PC1, PC2)'],
    scenario: 'Verify round-trip time and zero percent packet loss between two student workstations.',
    addressingTable: [
      { device: 'PC1', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.10', subnetMask: '255.255.255.0' },
      { device: 'PC2', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.20', subnetMask: '255.255.255.0' }
    ],
    targetTopologyDescription: 'PC1 and PC2 configured and communicating with 0% packet loss.',
    tasks: [
      { id: 'lab7-task1', title: 'Prepare Two Configured Hosts', description: 'Ensure two host devices are cabled and addressed.', points: 50, completed: false },
      { id: 'lab7-task2', title: 'Verify 0% Loss Ping', description: 'Run ping to confirm four successful replies.', points: 50, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Cable and Address Hosts',
        instructions: ['Ensure PC1 (192.168.1.10) and PC2 (192.168.1.20) are connected.']
      },
      {
        step: 2,
        title: 'Execute Ping',
        instructions: ['In PC1 terminal, execute: ping 192.168.1.20.'],
        terminalCommands: ['ping 192.168.1.20']
      }
    ],
    hints: {
      'lab7-task1': [
        { level: 1, label: 'General Direction', content: 'Ensure both hosts have valid IP addresses.' },
        { level: 2, label: 'Configuration Area', content: 'Check PC1 (192.168.1.10) and PC2 (192.168.1.20).' },
        { level: 3, label: 'Specific Solution', content: 'Cable PC1 to PC2 and assign matching /24 IPs.' }
      ],
      'lab7-task2': [
        { level: 1, label: 'General Direction', content: 'Run ping in the terminal.' },
        { level: 2, label: 'Configuration Area', content: 'Open PC1 terminal and ping PC2.' },
        { level: 3, label: 'Specific Solution', content: 'Type "ping 192.168.1.20".' }
      ]
    }
  },
  {
    id: 8,
    title: 'Lab 08: Assembling a SOHO Star Topology LAN',
    moduleNumber: 13,
    difficulty: 'Intermediate',
    estimatedMinutes: 30,
    learningObjectives: [
      'Build a complete small office/home office (SOHO) star topology network.',
      'Interconnect multiple hosts and a local server through a central switch.',
      'Verify full-mesh connectivity where every host can communicate with the server.'
    ],
    requiredDevices: ['1x Switch', '2x PC (PC1, PC2)', '1x Server (FileServer)'],
    scenario: 'Elohim Academy is establishing a branch administrative office with two staff PCs and a local file server connected via a central switch.',
    addressingTable: [
      { device: 'FileServer', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.5', subnetMask: '255.255.255.0' },
      { device: 'PC1', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.101', subnetMask: '255.255.255.0' },
      { device: 'PC2', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.102', subnetMask: '255.255.255.0' }
    ],
    targetTopologyDescription: 'Star topology with Switch at center, cabled to FileServer, PC1, and PC2.',
    tasks: [
      { id: 'lab8-task1', title: 'Place Star Topology Hardware', description: 'Place 1 Switch, at least 2 PCs, and 1 Server on the workspace.', points: 30, completed: false },
      { id: 'lab8-task2', title: 'Cable End Devices to Switch', description: 'Connect all PCs and Server to the central Switch.', points: 40, completed: false },
      { id: 'lab8-task3', title: 'Verify Full Star Connectivity', description: 'Configure IPs and verify both PCs can ping the Server (192.168.1.5).', points: 30, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Layout Hardware',
        instructions: ['Place Switch in center. Place PC1, PC2, and Server around it.']
      },
      {
        step: 2,
        title: 'Cable All Nodes',
        instructions: ['Connect PC1 to Switch, PC2 to Switch, and Server to Switch.']
      },
      {
        step: 3,
        title: 'Configure Addressing',
        instructions: [
          'Server: 192.168.1.5 / 255.255.255.0',
          'PC1: 192.168.1.101 / 255.255.255.0',
          'PC2: 192.168.1.102 / 255.255.255.0'
        ]
      },
      {
        step: 4,
        title: 'Test Connectivity',
        instructions: ['From PC1, ping 192.168.1.5. From PC2, ping 192.168.1.5.'],
        terminalCommands: ['ping 192.168.1.5']
      }
    ],
    hints: {
      'lab8-task1': [
        { level: 1, label: 'General Direction', content: 'Place 1 Switch, 2 PCs, and 1 Server.' },
        { level: 2, label: 'Configuration Area', content: 'Drag the required devices from the palette.' },
        { level: 3, label: 'Specific Solution', content: 'Ensure the canvas has Switch, PC1, PC2, and Server.' }
      ],
      'lab8-task2': [
        { level: 1, label: 'General Direction', content: 'Form a star topology.' },
        { level: 2, label: 'Configuration Area', content: 'Connect each device directly to the switch.' },
        { level: 3, label: 'Specific Solution', content: 'Run cables from PC1 -> Switch, PC2 -> Switch, Server -> Switch.' }
      ],
      'lab8-task3': [
        { level: 1, label: 'General Direction', content: 'Verify IP settings and ping.' },
        { level: 2, label: 'Configuration Area', content: 'Ensure all devices are on 192.168.1.0/24.' },
        { level: 3, label: 'Specific Solution', content: 'Set Server IP to 192.168.1.5 and ping it from PC1 and PC2.' }
      ]
    }
  },
  {
    id: 9,
    title: 'Lab 09: Configuring Dynamic IP Addressing (DHCP)',
    moduleNumber: 11,
    difficulty: 'Intermediate',
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure a DHCP server pool on a Server or Router.',
      'Define start IP, end IP, subnet mask, and default gateway parameters.',
      'Configure client workstations to obtain IP addresses dynamically via DHCP.'
    ],
    requiredDevices: ['1x Server (DHCP-Server)', '1x Switch', '1x PC (Client)'],
    scenario: 'Automate client host configuration by deploying a central DHCP server pool for Elohim Academy classrooms.',
    addressingTable: [
      { device: 'DHCP-Server', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.2', subnetMask: '255.255.255.0' },
      { device: 'Client-PC', interfaceName: 'FastEthernet0', ipAddress: 'DHCP Assigned', subnetMask: 'DHCP Assigned' }
    ],
    targetTopologyDescription: 'Server with DHCP enabled connected to Switch, with PC configured for DHCP.',
    tasks: [
      { id: 'lab9-task1', title: 'Enable DHCP Server Pool', description: 'Enable DHCP service on Server with pool 192.168.1.50 - 192.168.1.100.', points: 50, completed: false },
      { id: 'lab9-task2', title: 'Lease IP Address on Client', description: 'Configure PC to DHCP and request an IP address.', points: 50, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Configure Server IP',
        instructions: ['Set Server static IP: 192.168.1.2 / 255.255.255.0.']
      },
      {
        step: 2,
        title: 'Enable DHCP Service Pool',
        instructions: [
          'In Server configuration, go to "DHCP Service".',
          'Toggle "Enable DHCP".',
          'Set Start IP: 192.168.1.50, End IP: 192.168.1.100.',
          'Set Gateway: 192.168.1.1, DNS: 192.168.1.2.',
          'Save DHCP settings.'
        ]
      },
      {
        step: 3,
        title: 'Request DHCP on Client',
        instructions: [
          'Click PC, select "DHCP" radio button.',
          'Click "Request DHCP".',
          'Observe that the PC receives an IP in the 192.168.1.50 range!'
        ]
      }
    ],
    hints: {
      'lab9-task1': [
        { level: 1, label: 'General Direction', content: 'Enable the DHCP service on the Server.' },
        { level: 2, label: 'Configuration Area', content: 'Open Server config and navigate to DHCP Service.' },
        { level: 3, label: 'Specific Solution', content: 'Check "Enable DHCP" and set pool 192.168.1.50 - 192.168.1.100.' }
      ],
      'lab9-task2': [
        { level: 1, label: 'General Direction', content: 'Switch PC from Static to DHCP.' },
        { level: 2, label: 'Configuration Area', content: 'Open PC config, choose DHCP, and click Request DHCP.' },
        { level: 3, label: 'Specific Solution', content: 'Select DHCP on PC and trigger DHCP lease request.' }
      ]
    }
  },
  {
    id: 10,
    title: 'Lab 10: Configuring a SOHO Wireless Router',
    moduleNumber: 14,
    difficulty: 'Intermediate',
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure the internal LAN IP address and DHCP range on a Wireless Router.',
      'Configure a custom Wireless Network Name (SSID).',
      'Enable WPA2-Personal security with a Pre-Shared Key.'
    ],
    requiredDevices: ['1x Wireless Router'],
    scenario: 'Configure a new SOHO Wireless Router for the Elohim Academy faculty lounge with secure Wi-Fi access.',
    addressingTable: [
      { device: 'WirelessRouter', interfaceName: 'LAN', ipAddress: '192.168.50.1', subnetMask: '255.255.255.0' }
    ],
    targetTopologyDescription: 'Wireless Router configured with custom SSID and WPA2 security.',
    tasks: [
      { id: 'lab10-task1', title: 'Place Wireless Router', description: 'Add a Wireless Router to the workspace.', points: 30, completed: false },
      { id: 'lab10-task2', title: 'Configure Custom SSID', description: 'Set SSID to "Elohim-WiFi" (or any custom name).', points: 35, completed: false },
      { id: 'lab10-task3', title: 'Configure WPA2 Security', description: 'Set Security Mode to WPA2-PSK and enter a passphrase.', points: 35, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Open Wireless Router Config',
        instructions: ['Click the Wireless Router on the canvas to open settings.']
      },
      {
        step: 2,
        title: 'Configure Wireless Settings',
        instructions: [
          'In the Wireless tab, set SSID: "Elohim-WiFi".',
          'Select Security Mode: "WPA2-PSK".',
          'Enter Passphrase: "ElohimSecurePass123".',
          'Click Save.'
        ]
      }
    ],
    hints: {
      'lab10-task1': [
        { level: 1, label: 'General Direction', content: 'Place a Wireless Router on the canvas.' },
        { level: 2, label: 'Configuration Area', content: 'Look at the Wireless devices in the palette.' },
        { level: 3, label: 'Specific Solution', content: 'Drag the Wireless Router onto the canvas.' }
      ],
      'lab10-task2': [
        { level: 1, label: 'General Direction', content: 'Change the default SSID.' },
        { level: 2, label: 'Configuration Area', content: 'Open Wireless tab in device configuration.' },
        { level: 3, label: 'Specific Solution', content: 'Enter a custom SSID like "Elohim-WiFi".' }
      ],
      'lab10-task3': [
        { level: 1, label: 'General Direction', content: 'Enable WPA2 security.' },
        { level: 2, label: 'Configuration Area', content: 'Select WPA2-PSK and type a password.' },
        { level: 3, label: 'Specific Solution', content: 'Select WPA2-PSK and enter a strong passphrase.' }
      ]
    }
  },
  {
    id: 11,
    title: 'Lab 11: Associating Wireless Clients with WPA2',
    moduleNumber: 12,
    difficulty: 'Intermediate',
    estimatedMinutes: 25,
    learningObjectives: [
      'Associate a wireless client (Laptop) with a configured Wireless Router.',
      'Authenticate using a WPA2 Pre-Shared Key.',
      'Verify wireless IP acquisition via DHCP.'
    ],
    requiredDevices: ['1x Wireless Router', '1x Laptop'],
    scenario: 'A visiting professor at Elohim Academy needs to associate their laptop to the academy secure wireless network.',
    addressingTable: [
      { device: 'WirelessRouter', interfaceName: 'LAN', ipAddress: '192.168.1.1', subnetMask: '255.255.255.0' },
      { device: 'Laptop1', interfaceName: 'Wireless0', ipAddress: 'DHCP Assigned', subnetMask: 'DHCP Assigned' }
    ],
    targetTopologyDescription: 'Laptop associated with Wireless Router via matching SSID and passphrase.',
    tasks: [
      { id: 'lab11-task1', title: 'Place Wireless Client', description: 'Add a Laptop to the workspace.', points: 40, completed: false },
      { id: 'lab11-task2', title: 'Associate with Wireless Router', description: 'Associate Laptop with the router SSID and obtain an IP address.', points: 60, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Check Router Wireless Settings',
        instructions: ['Ensure Wireless Router has SSID and security configured.']
      },
      {
        step: 2,
        title: 'Connect Laptop to Wi-Fi',
        instructions: [
          'Click Laptop, navigate to Wireless tab.',
          'Enter matching SSID and Password.',
          'Click "Connect". Verify that the wireless link is active and an IP is acquired!'
        ]
      }
    ],
    hints: {
      'lab11-task1': [
        { level: 1, label: 'General Direction', content: 'Place a Laptop on the canvas.' },
        { level: 2, label: 'Configuration Area', content: 'Select Laptop from End Devices.' },
        { level: 3, label: 'Specific Solution', content: 'Drag a Laptop onto the canvas.' }
      ],
      'lab11-task2': [
        { level: 1, label: 'General Direction', content: 'Connect the Laptop to the Router SSID.' },
        { level: 2, label: 'Configuration Area', content: 'Open Laptop Wireless tab, type the router SSID, and connect.' },
        { level: 3, label: 'Specific Solution', content: 'Enter the exact SSID from the router and click Connect.' }
      ]
    }
  },
  {
    id: 12,
    title: 'Lab 12: Centralized Network Services (DNS & Web Server)',
    moduleNumber: 15,
    difficulty: 'Intermediate',
    estimatedMinutes: 30,
    learningObjectives: [
      'Configure an HTTP Web Server service to host website content.',
      'Configure a DNS Server with an A-record mapping a domain name to an IP.',
      'Configure client DNS settings and test domain name resolution.'
    ],
    requiredDevices: ['1x Server (AppServer)', '1x Switch', '1x PC'],
    scenario: 'Deploy Elohim Academy\'s internal portal website and configure local DNS resolution.',
    addressingTable: [
      { device: 'AppServer', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.50', subnetMask: '255.255.255.0' },
      { device: 'PC1', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.10', subnetMask: '255.255.255.0', dnsServer: '192.168.1.50' }
    ],
    targetTopologyDescription: 'Server with DNS and HTTP enabled, connected to PC1 via Switch.',
    tasks: [
      { id: 'lab12-task1', title: 'Configure DNS Service', description: 'Enable DNS on Server and add an A-record for "elohim.local" -> 192.168.1.50.', points: 35, completed: false },
      { id: 'lab12-task2', title: 'Enable Web Service (HTTP)', description: 'Enable HTTP service on the Server.', points: 30, completed: false },
      { id: 'lab12-task3', title: 'Configure PC DNS Resolver', description: 'Set PC1 DNS server address to point to 192.168.1.50.', points: 35, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Configure Server Services',
        instructions: [
          'Set Server IP: 192.168.1.50 / 255.255.255.0.',
          'Under DNS Service, enable DNS and add record: "elohim.local" -> 192.168.1.50.',
          'Under Web Service, enable HTTP service.'
        ]
      },
      {
        step: 2,
        title: 'Configure PC1 DNS',
        instructions: [
          'Set PC1 IP: 192.168.1.10 / 255.255.255.0.',
          'Set PC1 DNS Server: 192.168.1.50.'
        ]
      },
      {
        step: 3,
        title: 'Verify via nslookup and ping',
        instructions: [
          'In PC1 terminal, run: nslookup elohim.local',
          'Run: ping elohim.local'
        ],
        terminalCommands: ['nslookup elohim.local', 'ping elohim.local']
      }
    ],
    hints: {
      'lab12-task1': [
        { level: 1, label: 'General Direction', content: 'Enable DNS on the Server.' },
        { level: 2, label: 'Configuration Area', content: 'Open Server config -> DNS Service tab.' },
        { level: 3, label: 'Specific Solution', content: 'Toggle DNS on and add A-record: elohim.local -> 192.168.1.50.' }
      ],
      'lab12-task2': [
        { level: 1, label: 'General Direction', content: 'Enable HTTP service on Server.' },
        { level: 2, label: 'Configuration Area', content: 'Open Server config -> Web Service tab.' },
        { level: 3, label: 'Specific Solution', content: 'Toggle HTTP service to ON.' }
      ],
      'lab12-task3': [
        { level: 1, label: 'General Direction', content: 'Configure PC1 DNS server.' },
        { level: 2, label: 'Configuration Area', content: 'Set PC1 DNS address to match the Server IP.' },
        { level: 3, label: 'Specific Solution', content: 'Set PC1 DNS field to 192.168.1.50.' }
      ]
    }
  },
  {
    id: 13,
    title: 'Lab 13: Comprehensive Network Troubleshooting Challenge',
    moduleNumber: 16,
    difficulty: 'Intermediate',
    estimatedMinutes: 35,
    learningObjectives: [
      'Diagnose multiple misconfigurations across two subnets connected by a router.',
      'Fix incorrect IP addressing, wrong subnet masks, and missing default gateways.',
      'Verify complete end-to-end communication across routed network boundaries.'
    ],
    requiredDevices: ['1x Router', '2x Switch', '2x PC (PC1, PC2)'],
    scenario: 'A misconfigured network has isolated two departments. PC1 on Subnet A cannot communicate with PC2 on Subnet B through the campus router. Use your diagnostic skills to identify and resolve all configuration errors!',
    addressingTable: [
      { device: 'Router1 (LAN1)', interfaceName: 'GigabitEthernet0/0', ipAddress: '192.168.1.1', subnetMask: '255.255.255.0' },
      { device: 'Router1 (LAN2)', interfaceName: 'GigabitEthernet0/1', ipAddress: '192.168.2.1', subnetMask: '255.255.255.0' },
      { device: 'PC1', interfaceName: 'FastEthernet0', ipAddress: '192.168.1.10', subnetMask: '255.255.255.0', defaultGateway: '192.168.1.1' },
      { device: 'PC2', interfaceName: 'FastEthernet0', ipAddress: '192.168.2.10', subnetMask: '255.255.255.0', defaultGateway: '192.168.2.1' }
    ],
    targetTopologyDescription: 'PC1 (Subnet 1) and PC2 (Subnet 2) routed through Router1 with verified end-to-end ping.',
    tasks: [
      { id: 'lab13-task1', title: 'Troubleshoot and Correct PC1', description: 'Verify and fix PC1: IP 192.168.1.10, Mask 255.255.255.0, Gateway 192.168.1.1.', points: 35, completed: false },
      { id: 'lab13-task2', title: 'Troubleshoot and Correct PC2', description: 'Verify and fix PC2: IP 192.168.2.10, Mask 255.255.255.0, Gateway 192.168.2.1.', points: 35, completed: false },
      { id: 'lab13-task3', title: 'Verify Routed Inter-Network Ping', description: 'Ping PC2 (192.168.2.10) from PC1 across the router.', points: 30, completed: false }
    ],
    stepByStepGuide: [
      {
        step: 1,
        title: 'Inspect PC1 Settings',
        instructions: [
          'Open PC1 terminal, run "ipconfig".',
          'Notice if IP, Mask, or Gateway are missing or on the wrong subnet.',
          'Correct PC1 to 192.168.1.10 / 255.255.255.0 with Gateway 192.168.1.1.'
        ],
        terminalCommands: ['ipconfig']
      },
      {
        step: 2,
        title: 'Inspect PC2 Settings',
        instructions: [
          'Open PC2 terminal, run "ipconfig".',
          'Correct PC2 to 192.168.2.10 / 255.255.255.0 with Gateway 192.168.2.1.'
        ],
        terminalCommands: ['ipconfig']
      },
      {
        step: 3,
        title: 'Execute End-to-End Ping',
        instructions: [
          'From PC1, ping 192.168.2.10.',
          'Observe successful routed replies with TTL=63!'
        ],
        terminalCommands: ['ping 192.168.2.10']
      }
    ],
    hints: {
      'lab13-task1': [
        { level: 1, label: 'General Direction', content: 'Check PC1 network settings against the addressing table.' },
        { level: 2, label: 'Configuration Area', content: 'Ensure PC1 has IP 192.168.1.10, mask 255.255.255.0, and default gateway 192.168.1.1.' },
        { level: 3, label: 'Specific Solution', content: 'Set PC1: IP 192.168.1.10, Mask 255.255.255.0, Gateway 192.168.1.1.' }
      ],
      'lab13-task2': [
        { level: 1, label: 'General Direction', content: 'Check PC2 network settings against the addressing table.' },
        { level: 2, label: 'Configuration Area', content: 'Ensure PC2 has IP 192.168.2.10, mask 255.255.255.0, and default gateway 192.168.2.1.' },
        { level: 3, label: 'Specific Solution', content: 'Set PC2: IP 192.168.2.10, Mask 255.255.255.0, Gateway 192.168.2.1.' }
      ],
      'lab13-task3': [
        { level: 1, label: 'General Direction', content: 'Test end-to-end routing.' },
        { level: 2, label: 'Configuration Area', content: 'Open PC1 terminal and ping PC2\'s IP.' },
        { level: 3, label: 'Specific Solution', content: 'Execute "ping 192.168.2.10" on PC1.' }
      ]
    },
    troubleshootingChallenge: {
      scenario: 'PC1 is missing a default gateway while attempting to ping PC2 on a remote subnet.',
      symptom: 'Ping fails with "Destination host unreachable" because PC1 has no gateway to forward remote packets.',
      resolution: 'Configure Default Gateway 192.168.1.1 on PC1.'
    }
  }
];

export function getLabById(id: number): PracticalLab | undefined {
  return allLabs.find(l => l.id === id);
}
