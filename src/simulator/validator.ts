import type { NetworkTopology } from '../types/simulator';
import type { PracticalLab, LabEvaluationResult, LabVerificationCheck, LabHint } from '../types/lab';
import { isSameSubnet, isValidIp, simulatePing } from './engine';

export function evaluateLab(
  lab: PracticalLab,
  topology: NetworkTopology
): LabEvaluationResult {
  const checks: LabVerificationCheck[] = [];

  const getHints = (taskId: string): LabHint[] => {
    return lab.hints[taskId] || [
      { level: 1, label: 'General Direction', content: 'Review the lab objectives and addressing table.' },
      { level: 2, label: 'Configuration Area', content: 'Check device connection and IP configuration.' },
      { level: 3, label: 'Specific Solution', content: 'Ensure all devices are connected with valid IP addresses.' }
    ];
  };

  switch (lab.id) {
    case 1: {
      // Lab 1: Identify network devices and their functions
      const hasEndDevice = topology.devices.some(d => d.type === 'pc' || d.type === 'laptop');
      const hasSwitch = topology.devices.some(d => d.type === 'switch');
      const hasRouter = topology.devices.some(d => d.type === 'router' || d.type === 'wireless-router');
      const hasServer = topology.devices.some(d => d.type === 'server');

      checks.push({
        taskId: 'lab1-task1',
        passed: hasEndDevice,
        message: hasEndDevice ? 'End device (PC or Laptop) placed on canvas.' : 'Please add at least one End Device (PC or Laptop) to the workspace.',
        hints: getHints('lab1-task1')
      });

      checks.push({
        taskId: 'lab1-task2',
        passed: hasSwitch,
        message: hasSwitch ? 'Layer 2 Switch placed on canvas.' : 'Add a Network Switch to act as the central interconnect.',
        hints: getHints('lab1-task2')
      });

      checks.push({
        taskId: 'lab1-task3',
        passed: hasRouter,
        message: hasRouter ? 'Router placed on canvas.' : 'Add a Router or Wireless Router to represent the network gateway.',
        hints: getHints('lab1-task3')
      });

      checks.push({
        taskId: 'lab1-task4',
        passed: hasServer,
        message: hasServer ? 'Network Server placed on canvas.' : 'Add a Server to represent network application resources.',
        hints: getHints('lab1-task4')
      });
      break;
    }

    case 2: {
      // Lab 2: Peer-to-Peer Connection between two computers
      const pcs = topology.devices.filter(d => d.type === 'pc' || d.type === 'laptop');
      const hasTwoPcs = pcs.length >= 2;
      const pc1 = pcs[0];
      const pc2 = pcs[1];

      const areCabled = hasTwoPcs && topology.cables.some(c =>
        (c.fromDeviceId === pc1.id && c.toDeviceId === pc2.id) ||
        (c.toDeviceId === pc1.id && c.fromDeviceId === pc2.id)
      );

      const pc1Ip = pc1?.interfaces[0]?.ip;
      const pc2Ip = pc2?.interfaces[0]?.ip;
      const mask = pc1?.interfaces[0]?.subnetMask || '255.255.255.0';

      const validAddressing = hasTwoPcs && isValidIp(pc1Ip) && isValidIp(pc2Ip) && pc1Ip !== pc2Ip && isSameSubnet(pc1Ip, pc2Ip, mask);

      let pingPass = false;
      if (hasTwoPcs && areCabled && validAddressing) {
        const pingTest = simulatePing(pc1.id, pc2Ip, topology);
        pingPass = pingTest.result.success;
      }

      checks.push({
        taskId: 'lab2-task1',
        passed: hasTwoPcs,
        message: hasTwoPcs ? 'Two host computers present on workspace.' : 'Place two computers (PC1 and PC2) on the workspace.',
        hints: getHints('lab2-task1')
      });

      checks.push({
        taskId: 'lab2-task2',
        passed: areCabled,
        message: areCabled ? 'Direct cable link connected between PC1 and PC2.' : 'Connect a virtual Ethernet cable directly between PC1 and PC2.',
        hints: getHints('lab2-task2')
      });

      checks.push({
        taskId: 'lab2-task3',
        passed: validAddressing,
        message: validAddressing ? 'Both computers configured with valid IPv4 addresses on the same subnet.' : 'Configure PC1 and PC2 with unique IPs in the same subnet (e.g., 192.168.1.10 and 192.168.1.20 / 255.255.255.0).',
        hints: getHints('lab2-task3')
      });

      checks.push({
        taskId: 'lab2-task4',
        passed: pingPass,
        message: pingPass ? 'End-to-end ICMP ping verified between hosts!' : 'Test connectivity by pinging PC2 from PC1.',
        hints: getHints('lab2-task4')
      });
      break;
    }

    case 3: {
      // Lab 3: Connect Devices using Ethernet and a Switch
      const switchDev = topology.devices.find(d => d.type === 'switch');
      const pcs = topology.devices.filter(d => d.type === 'pc' || d.type === 'laptop');

      const pcsConnectedToSwitch = pcs.filter(pc =>
        topology.cables.some(c =>
          (c.fromDeviceId === pc.id && c.toDeviceId === switchDev?.id) ||
          (c.toDeviceId === pc.id && c.fromDeviceId === switchDev?.id)
        )
      );

      const hasSwitch = !!switchDev;
      const atLeastTwoConnected = pcsConnectedToSwitch.length >= 2;

      let connectivityPassed = false;
      if (atLeastTwoConnected) {
        const ip2 = pcsConnectedToSwitch[1].interfaces[0]?.ip;
        if (ip2 && isValidIp(ip2)) {
          connectivityPassed = simulatePing(pcsConnectedToSwitch[0].id, ip2, topology).result.success;
        }
      }

      checks.push({
        taskId: 'lab3-task1',
        passed: hasSwitch,
        message: hasSwitch ? 'Central Switch placed.' : 'Place a Switch on the canvas.',
        hints: getHints('lab3-task1')
      });

      checks.push({
        taskId: 'lab3-task2',
        passed: atLeastTwoConnected,
        message: atLeastTwoConnected ? `Connected ${pcsConnectedToSwitch.length} computers to switch ports.` : 'Connect at least two computers to the Switch using Ethernet cables.',
        hints: getHints('lab3-task2')
      });

      checks.push({
        taskId: 'lab3-task3',
        passed: connectivityPassed,
        message: connectivityPassed ? 'Successful communication through the central switch!' : 'Ensure computers have valid IP addresses and can ping each other through the switch.',
        hints: getHints('lab3-task3')
      });
      break;
    }

    case 4: {
      // Lab 4: Explore How a Switch Forwards Traffic & Learns MACs
      const switchDev = topology.devices.find(d => d.type === 'switch');
      const macCount = switchDev?.macTable?.length || 0;
      const hasLearnedMacs = macCount >= 2;

      checks.push({
        taskId: 'lab4-task1',
        passed: !!switchDev,
        message: switchDev ? 'Switch present in topology.' : 'Ensure a switch is connected in the topology.',
        hints: getHints('lab4-task1')
      });

      checks.push({
        taskId: 'lab4-task2',
        passed: hasLearnedMacs,
        message: hasLearnedMacs ? `Switch MAC address table dynamically populated (${macCount} learned entries).` : 'Run a ping between two connected computers to trigger MAC learning on the switch.',
        hints: getHints('lab4-task2')
      });
      break;
    }

    case 5: {
      // Lab 5: Configure IPv4 Addresses
      const pc1 = topology.devices.find(d => d.name.toLowerCase().includes('pc1') || d.name.toLowerCase().includes('pc-1'));
      const pc2 = topology.devices.find(d => d.name.toLowerCase().includes('pc2') || d.name.toLowerCase().includes('pc-2'));

      const pc1Ip = pc1?.interfaces[0]?.ip;
      const pc2Ip = pc2?.interfaces[0]?.ip;

      const pc1Valid = pc1Ip === '192.168.10.10' && pc1?.interfaces[0]?.subnetMask === '255.255.255.0';
      const pc2Valid = pc2Ip === '192.168.10.20' && pc2?.interfaces[0]?.subnetMask === '255.255.255.0';

      checks.push({
        taskId: 'lab5-task1',
        passed: pc1Valid,
        message: pc1Valid ? 'PC1 correctly configured with 192.168.10.10 / 255.255.255.0.' : 'Set PC1 IPv4 to 192.168.10.10 and mask 255.255.255.0.',
        hints: getHints('lab5-task1')
      });

      checks.push({
        taskId: 'lab5-task2',
        passed: pc2Valid,
        message: pc2Valid ? 'PC2 correctly configured with 192.168.10.20 / 255.255.255.0.' : 'Set PC2 IPv4 to 192.168.10.20 and mask 255.255.255.0.',
        hints: getHints('lab5-task2')
      });

      let pingPass = false;
      if (pc1 && pc2 && pc1Valid && pc2Valid) {
        pingPass = simulatePing(pc1.id, '192.168.10.20', topology).result.success;
      }

      checks.push({
        taskId: 'lab5-task3',
        passed: pingPass,
        message: pingPass ? 'Layer 3 IPv4 verification successful between PC1 and PC2!' : 'Ensure PC1 and PC2 are cabled and can ping each other.',
        hints: getHints('lab5-task3')
      });
      break;
    }

    case 6: {
      // Lab 6: Configure a Default Gateway
      const router = topology.devices.find(d => d.type === 'router');
      const pc = topology.devices.find(d => d.type === 'pc');

      const routerIp = router?.interfaces[0]?.ip || '192.168.1.1';
      const pcGateway = pc?.interfaces[0]?.gateway;
      const pcIp = pc?.interfaces[0]?.ip;

      const routerConfigured = isValidIp(routerIp);
      const gatewayMatches = pcGateway === routerIp;
      const isSubnetOk = pcIp && pcGateway ? isSameSubnet(pcIp, pcGateway, pc?.interfaces[0]?.subnetMask || '255.255.255.0') : false;

      checks.push({
        taskId: 'lab6-task1',
        passed: routerConfigured,
        message: routerConfigured ? `Router LAN interface configured with ${routerIp}.` : 'Configure Router with an IP address (e.g. 192.168.1.1).',
        hints: getHints('lab6-task1')
      });

      checks.push({
        taskId: 'lab6-task2',
        passed: gatewayMatches && isSubnetOk,
        message: gatewayMatches && isSubnetOk ? 'PC Default Gateway correctly points to Router LAN IP.' : 'Set PC Default Gateway to match the Router LAN IP address.',
        hints: getHints('lab6-task2')
      });

      let pingGatewayPass = false;
      if (pc && router && gatewayMatches) {
        pingGatewayPass = simulatePing(pc.id, routerIp, topology).result.success;
      }

      checks.push({
        taskId: 'lab6-task3',
        passed: pingGatewayPass,
        message: pingGatewayPass ? 'PC successfully pings its Default Gateway!' : 'Connect PC to Router (or via Switch) and test ping to Gateway.',
        hints: getHints('lab6-task3')
      });
      break;
    }

    case 7: {
      // Lab 7: Test Connectivity using Ping
      const pcs = topology.devices.filter(d => d.type === 'pc' || d.type === 'laptop');
      let pingSuccess = false;

      if (pcs.length >= 2) {
        const targetIp = pcs[1].interfaces[0]?.ip;
        if (targetIp && isValidIp(targetIp)) {
          pingSuccess = simulatePing(pcs[0].id, targetIp, topology).result.success;
        }
      }

      checks.push({
        taskId: 'lab7-task1',
        passed: pcs.length >= 2,
        message: pcs.length >= 2 ? 'Two hosts configured.' : 'Place and configure two host devices.',
        hints: getHints('lab7-task1')
      });

      checks.push({
        taskId: 'lab7-task2',
        passed: pingSuccess,
        message: pingSuccess ? 'Ping verification completed successfully with 0% packet loss!' : 'Use ping in the terminal to verify bidirectional connectivity between hosts.',
        hints: getHints('lab7-task2')
      });
      break;
    }

    case 8: {
      // Lab 8: Build a Small LAN (Star Topology)
      const sw = topology.devices.find(d => d.type === 'switch');
      const pcs = topology.devices.filter(d => d.type === 'pc' || d.type === 'laptop');
      const srv = topology.devices.find(d => d.type === 'server');

      const allDevicesPresent = !!sw && pcs.length >= 2 && !!srv;

      checks.push({
        taskId: 'lab8-task1',
        passed: allDevicesPresent,
        message: allDevicesPresent ? 'All required devices (Switch, 2 PCs, Server) placed in star topology.' : 'Place 1 Switch, at least 2 PCs, and 1 Server on the workspace.',
        hints: getHints('lab8-task1')
      });

      // Check all devices connected to switch
      const allConnectedToSwitch = allDevicesPresent && [...pcs, srv!].every(dev =>
        topology.cables.some(c =>
          (c.fromDeviceId === dev.id && c.toDeviceId === sw.id) ||
          (c.toDeviceId === dev.id && c.fromDeviceId === sw.id)
        )
      );

      checks.push({
        taskId: 'lab8-task2',
        passed: allConnectedToSwitch,
        message: allConnectedToSwitch ? 'All end devices cabled to central Switch.' : 'Connect all PCs and Server to the central Switch ports.',
        hints: getHints('lab8-task2')
      });

      let fullConnectivity = false;
      if (allConnectedToSwitch && srv?.interfaces[0]?.ip) {
        const ping1 = simulatePing(pcs[0].id, srv.interfaces[0].ip, topology).result.success;
        const ping2 = simulatePing(pcs[1].id, srv.interfaces[0].ip, topology).result.success;
        fullConnectivity = ping1 && ping2;
      }

      checks.push({
        taskId: 'lab8-task3',
        passed: fullConnectivity,
        message: fullConnectivity ? 'LAN star topology fully operational and verified!' : 'Ensure all devices are configured with consistent IPs (192.168.1.0/24) and can ping the Server.',
        hints: getHints('lab8-task3')
      });
      break;
    }

    case 9: {
      // Lab 9: Configure DHCP
      const dhcpDevice = topology.devices.find(d => d.dhcpPool && d.dhcpPool.enabled);
      const pcs = topology.devices.filter(d => d.type === 'pc' || d.type === 'laptop');
      const dhcpClient = pcs.find(p => p.interfaces[0]?.isDhcp && p.interfaces[0]?.ip && !p.interfaces[0]?.ip.startsWith('169.254'));

      checks.push({
        taskId: 'lab9-task1',
        passed: !!dhcpDevice,
        message: dhcpDevice ? `DHCP Server enabled on ${dhcpDevice.name} with pool ${dhcpDevice.dhcpPool?.startIp} - ${dhcpDevice.dhcpPool?.endIp}.` : 'Enable the DHCP Service pool on the Server or Router.',
        hints: getHints('lab9-task1')
      });

      checks.push({
        taskId: 'lab9-task2',
        passed: !!dhcpClient,
        message: dhcpClient ? `${dhcpClient.name} successfully leased IPv4 address ${dhcpClient.interfaces[0].ip} via DHCP!` : 'Set PC interface to DHCP and click "Request DHCP" to lease an address.',
        hints: getHints('lab9-task2')
      });
      break;
    }

    case 10: {
      // Lab 10: Configure a Wireless Router
      const wr = topology.devices.find(d => d.type === 'wireless-router');
      const hasSsid = wr?.wireless && wr.wireless.ssid && wr.wireless.ssid !== 'Default';
      const hasSecurity = wr?.wireless && (wr.wireless.security === 'wpa2-psk' || wr.wireless.security === 'wpa3-sae') && !!wr.wireless.password;

      checks.push({
        taskId: 'lab10-task1',
        passed: !!wr,
        message: wr ? 'Wireless Router placed in network.' : 'Place a Wireless Router on the workspace.',
        hints: getHints('lab10-task1')
      });

      checks.push({
        taskId: 'lab10-task2',
        passed: !!hasSsid,
        message: hasSsid ? `Custom SSID configured: "${wr?.wireless?.ssid}".` : 'Configure a custom SSID (e.g. "ElohimAcademy-WiFi") on the Wireless Router.',
        hints: getHints('lab10-task2')
      });

      checks.push({
        taskId: 'lab10-task3',
        passed: !!hasSecurity,
        message: hasSecurity ? 'WPA2/WPA3 security and passphrase configured.' : 'Enable WPA2-PSK security and set a strong passphrase on the Wireless Router.',
        hints: getHints('lab10-task3')
      });
      break;
    }

    case 11: {
      // Lab 11: Connect Wireless Clients
      const wr = topology.devices.find(d => d.type === 'wireless-router');
      const laptops = topology.devices.filter(d => d.type === 'laptop');

      const connectedLaptop = laptops.find(laptop =>
        laptop.wireless?.ssid === wr?.wireless?.ssid &&
        laptop.interfaces[0]?.status === 'up' &&
        isValidIp(laptop.interfaces[0]?.ip)
      );

      checks.push({
        taskId: 'lab11-task1',
        passed: laptops.length > 0,
        message: laptops.length > 0 ? 'Wireless client (Laptop) present.' : 'Place a Laptop on the workspace.',
        hints: getHints('lab11-task1')
      });

      checks.push({
        taskId: 'lab11-task2',
        passed: !!connectedLaptop,
        message: connectedLaptop ? `Laptop associated with SSID "${wr?.wireless?.ssid}" with valid IP ${connectedLaptop.interfaces[0].ip}.` : 'Associate Laptop to the Wireless Router SSID and ensure it acquires an IP address.',
        hints: getHints('lab11-task2')
      });
      break;
    }

    case 12: {
      // Lab 12: Configure Basic Network Services (DNS & Web Server)
      const server = topology.devices.find(d => d.type === 'server');
      const hasDns = server?.dnsService && server.dnsService.enabled && Object.keys(server.dnsService.records).length > 0;
      const hasHttp = server?.httpService && server.httpService.enabled;

      const pc = topology.devices.find(d => d.type === 'pc');
      const pcHasDnsConfigured = pc?.interfaces[0]?.dns === server?.interfaces[0]?.ip;

      checks.push({
        taskId: 'lab12-task1',
        passed: !!hasDns,
        message: hasDns ? 'DNS Service active with configured A-records.' : 'Enable DNS service on the Server and add an A-record (e.g., elohim.local -> server IP).',
        hints: getHints('lab12-task1')
      });

      checks.push({
        taskId: 'lab12-task2',
        passed: !!hasHttp,
        message: hasHttp ? 'HTTP Web Server service active.' : 'Enable HTTP service on the Server.',
        hints: getHints('lab12-task2')
      });

      checks.push({
        taskId: 'lab12-task3',
        passed: !!pcHasDnsConfigured,
        message: pcHasDnsConfigured ? 'PC configured with Server IP as its DNS resolver.' : 'Set the PC DNS Server address to point to the Server IP.',
        hints: getHints('lab12-task3')
      });
      break;
    }

    case 13: {
      // Lab 13: Diagnose and Troubleshoot a Complete Small Network
      const pc1 = topology.devices.find(d => d.name.toLowerCase().includes('pc1'));
      const pc2 = topology.devices.find(d => d.name.toLowerCase().includes('pc2'));
      const router = topology.devices.find(d => d.type === 'router');

      // Verify PC1 has correct subnet and gateway
      const pc1Ok = pc1?.interfaces[0]?.ip === '192.168.1.10' &&
                    pc1?.interfaces[0]?.subnetMask === '255.255.255.0' &&
                    pc1?.interfaces[0]?.gateway === '192.168.1.1';

      // Verify PC2 has correct subnet and gateway
      const pc2Ok = pc2?.interfaces[0]?.ip === '192.168.2.10' &&
                    pc2?.interfaces[0]?.subnetMask === '255.255.255.0' &&
                    pc2?.interfaces[0]?.gateway === '192.168.2.1';

      // Verify end-to-end ping
      let pingOk = false;
      if (pc1 && pc2 && router) {
        pingOk = simulatePing(pc1.id, '192.168.2.10', topology).result.success;
      }

      checks.push({
        taskId: 'lab13-task1',
        passed: !!pc1Ok,
        message: pc1Ok ? 'PC1 IP and Default Gateway configuration corrected.' : 'Troubleshoot and fix PC1: Check IP (192.168.1.10), Mask (255.255.255.0), and Gateway (192.168.1.1).',
        hints: getHints('lab13-task1')
      });

      checks.push({
        taskId: 'lab13-task2',
        passed: !!pc2Ok,
        message: pc2Ok ? 'PC2 IP and Default Gateway configuration corrected.' : 'Troubleshoot and fix PC2: Check IP (192.168.2.10), Mask (255.255.255.0), and Gateway (192.168.2.1).',
        hints: getHints('lab13-task2')
      });

      checks.push({
        taskId: 'lab13-task3',
        passed: pingOk,
        message: pingOk ? 'Inter-network communication fully restored and verified through Router!' : 'Verify end-to-end connectivity by pinging from PC1 to PC2 across the router.',
        hints: getHints('lab13-task3')
      });
      break;
    }

    default: {
      checks.push({
        taskId: 'generic-check',
        passed: topology.devices.length > 0,
        message: 'Devices present in workspace.',
        hints: getHints('generic-check')
      });
      break;
    }
  }

  const passedCount = checks.filter(c => c.passed).length;
  const totalPoints = lab.tasks.reduce((sum, t) => sum + t.points, 0) || 100;
  const score = checks.length > 0 ? Math.round((passedCount / checks.length) * totalPoints) : 0;
  const overallPassed = checks.length > 0 && checks.every(c => c.passed);

  return {
    overallPassed,
    score,
    totalPoints,
    checks,
    feedbackSummary: overallPassed
      ? 'Congratulations! All lab objectives and verification checks passed.'
      : `In progress: ${passedCount} of ${checks.length} criteria met. Consult the progressive hints for guidance.`
  };
}
