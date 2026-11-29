import type {
  Device,
  Cable,
  NetworkTopology,
  PingResult,
  SimPacket,
  DeviceInterface
} from '../types/simulator';

// Helper: Convert IPv4 string to 32-bit unsigned integer
export function ipToLong(ip: string): number {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return 0;
  return parts.reduce((acc, octet) => ((acc << 8) + parseInt(octet, 10)) >>> 0, 0);
}

// Helper: Convert 32-bit integer to IPv4 string
export function longToIp(long: number): string {
  return [
    (long >>> 24) & 255,
    (long >>> 16) & 255,
    (long >>> 8) & 255,
    long & 255
  ].join('.');
}

// Validate IPv4 format
export function isValidIp(ip: string): boolean {
  if (!ip) return false;
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return false;
  return parts.every(part => {
    if (!/^\d+$/.test(part)) return false;
    const n = parseInt(part, 10);
    return n >= 0 && n <= 255;
  });
}

// Validate standard IPv4 Subnet Mask
export function isValidSubnetMask(mask: string): boolean {
  if (!isValidIp(mask)) return false;
  const long = ipToLong(mask);
  // Invert and check if + 1 is a power of 2
  const inverted = (~long) >>> 0;
  return (inverted & (inverted + 1)) === 0;
}

// Calculate Network ID from IP and Mask
export function getNetworkId(ip: string, mask: string): string {
  if (!isValidIp(ip) || !isValidSubnetMask(mask)) return '';
  const netLong = (ipToLong(ip) & ipToLong(mask)) >>> 0;
  return longToIp(netLong);
}

// Calculate Broadcast Address
export function getBroadcastAddress(ip: string, mask: string): string {
  if (!isValidIp(ip) || !isValidSubnetMask(mask)) return '';
  const bcastLong = (ipToLong(ip) | (~ipToLong(mask) >>> 0)) >>> 0;
  return longToIp(bcastLong);
}

// Check if two IPs reside within the exact same subnet
export function isSameSubnet(ip1: string, ip2: string, mask: string): boolean {
  if (!isValidIp(ip1) || !isValidIp(ip2) || !isValidSubnetMask(mask)) return false;
  return getNetworkId(ip1, mask) === getNetworkId(ip2, mask);
}

// Find cable connected to a device interface
export function findConnectedCable(
  deviceId: string,
  interfaceId: string,
  cables: Cable[]
): { cable: Cable; remoteDeviceId: string; remoteInterfaceId: string } | null {
  for (const c of cables) {
    if (c.fromDeviceId === deviceId && c.fromInterfaceId === interfaceId) {
      return { cable: c, remoteDeviceId: c.toDeviceId, remoteInterfaceId: c.toInterfaceId };
    }
    if (c.toDeviceId === deviceId && c.toInterfaceId === interfaceId) {
      return { cable: c, remoteDeviceId: c.fromDeviceId, remoteInterfaceId: c.fromInterfaceId };
    }
  }
  return null;
}

// Graph search: Find all devices reachable in the Layer 2 broadcast domain (via switches and cables)
export function getL2BroadcastDomain(
  startDeviceId: string,
  topology: NetworkTopology
): { deviceIds: Set<string>; pathMap: Map<string, string[]> } {
  const visited = new Set<string>();
  const pathMap = new Map<string, string[]>();
  const queue: { deviceId: string; path: string[] }[] = [{ deviceId: startDeviceId, path: [startDeviceId] }];
  visited.add(startDeviceId);
  pathMap.set(startDeviceId, [startDeviceId]);

  const deviceMap = new Map<string, Device>(topology.devices.map(d => [d.id, d]));

  while (queue.length > 0) {
    const { deviceId, path } = queue.shift()!;
    const currentDevice = deviceMap.get(deviceId);
    if (!currentDevice) continue;

    // End-devices or routers do NOT bridge/forward L2 frames further, unless it's a switch or access point
    const canForwardL2 = currentDevice.type === 'switch' || currentDevice.type === 'access-point' || deviceId === startDeviceId;

    if (!canForwardL2 && deviceId !== startDeviceId) {
      // It's an end device or router interface in this L2 domain; reached, but doesn't forward further
      continue;
    }

    // Explore connected cables
    for (const cable of topology.cables) {
      let nextId: string | null = null;
      if (cable.fromDeviceId === deviceId) {
        nextId = cable.toDeviceId;
      } else if (cable.toDeviceId === deviceId) {
        nextId = cable.fromDeviceId;
      }

      if (nextId && !visited.has(nextId)) {
        visited.add(nextId);
        const newPath = [...path, nextId];
        pathMap.set(nextId, newPath);
        queue.push({ deviceId: nextId, path: newPath });
      }
    }
  }

  return { deviceIds: visited, pathMap };
}

// Find device by IP address
export function findDeviceByIp(
  ip: string,
  devices: Device[]
): { device: Device; iface: DeviceInterface } | null {
  for (const dev of devices) {
    for (const iface of dev.interfaces) {
      if (iface.status === 'up' && iface.ip === ip) {
        return { device: dev, iface };
      }
    }
  }
  return null;
}

// Update switch MAC tables upon receiving a frame on a port
export function recordSwitchMacLearning(
  topology: NetworkTopology,
  path: string[]
): void {
  for (let i = 0; i < path.length; i++) {
    const currentId = path[i];
    const dev = topology.devices.find(d => d.id === currentId);
    if (!dev || (dev.type !== 'switch' && dev.type !== 'access-point')) continue;

    // Find previous hop to determine arrival port
    const prevId = path[i - 1];
    if (prevId) {
      const sourceDev = topology.devices.find(d => d.id === path[0]);
      if (sourceDev && sourceDev.interfaces[0]) {
        const sourceMac = sourceDev.interfaces[0].mac;
        // Cable connecting prevId and currentId
        const cable = topology.cables.find(
          c => (c.fromDeviceId === prevId && c.toDeviceId === currentId) ||
               (c.toDeviceId === prevId && c.fromDeviceId === currentId)
        );
        const portName = cable ? (cable.fromDeviceId === currentId ? cable.fromInterfaceId : cable.toInterfaceId) : 'Fa0/1';

        dev.macTable = dev.macTable || [];
        const existingIdx = dev.macTable.findIndex(m => m.mac === sourceMac);
        if (existingIdx >= 0) {
          dev.macTable[existingIdx].port = portName;
          dev.macTable[existingIdx].timestamp = Date.now();
        } else {
          dev.macTable.push({
            mac: sourceMac,
            port: portName,
            vlan: 1,
            timestamp: Date.now()
          });
        }
      }
    }
  }
}

// Deterministic PING Simulation Engine
export function simulatePing(
  sourceDeviceId: string,
  targetDestination: string,
  topology: NetworkTopology
): {
  result: PingResult;
  packetTrace: SimPacket[];
  updatedTopology: NetworkTopology;
} {
  const clonedTopology: NetworkTopology = JSON.parse(JSON.stringify(topology));
  const sourceDevice = clonedTopology.devices.find(d => d.id === sourceDeviceId);

  const packetTrace: SimPacket[] = [];

  const defaultFail = (explanation: string, hops: string[] = []): {
    result: PingResult;
    packetTrace: SimPacket[];
    updatedTopology: NetworkTopology;
  } => ({
    result: {
      host: targetDestination,
      ip: targetDestination,
      packetsSent: 4,
      packetsReceived: 0,
      packetLossPercent: 100,
      times: [],
      ttl: 0,
      hops,
      success: false,
      explanation
    },
    packetTrace,
    updatedTopology: clonedTopology
  });

  if (!sourceDevice) {
    return defaultFail('Source device does not exist.');
  }

  const destTrimmed = targetDestination.trim();

  // Check self-loopback ping (127.0.0.1) first - loopback works at TCP/IP software stack even before physical IP assignment
  if (destTrimmed === '127.0.0.1' || destTrimmed === 'localhost') {
    return {
      result: {
        host: targetDestination,
        ip: '127.0.0.1',
        packetsSent: 4,
        packetsReceived: 4,
        packetLossPercent: 0,
        times: [1, 1, 1, 1],
        ttl: 128,
        hops: [sourceDevice.name],
        success: true,
        explanation: 'Loopback interface test succeeded (127.0.0.1). TCP/IP protocol stack is functioning properly.'
      },
      packetTrace: [],
      updatedTopology: clonedTopology
    };
  }

  const srcIface = sourceDevice.interfaces.find(i => i.status === 'up');
  if (!srcIface || !isValidIp(srcIface.ip)) {
    return defaultFail(`Ping request could not find host ${targetDestination}. Please check that network adapter on ${sourceDevice.name} is configured with an IP address and is UP.`);
  }

  // Check if pinging own adapter IP
  if (destTrimmed === srcIface.ip) {
    return {
      result: {
        host: targetDestination,
        ip: srcIface.ip,
        packetsSent: 4,
        packetsReceived: 4,
        packetLossPercent: 0,
        times: [1, 1, 1, 1],
        ttl: 128,
        hops: [sourceDevice.name],
        success: true,
        explanation: `Reply from ${srcIface.ip}: Local adapter interface is active and healthy.`
      },
      packetTrace: [],
      updatedTopology: clonedTopology
    };
  }

  // Check if destination is hostname or IP
  let destIp = destTrimmed;

  // Determine if destination is local or remote
  const isLocal = isSameSubnet(srcIface.ip, destIp, srcIface.subnetMask);

  if (isLocal) {
    // Same subnet: Target must be in the same Layer 2 broadcast domain
    const { deviceIds, pathMap } = getL2BroadcastDomain(sourceDevice.id, clonedTopology);

    const destTarget = findDeviceByIp(destIp, clonedTopology.devices);
    if (!destTarget) {
      return defaultFail(`Request timed out. Destination IP ${destIp} is on local subnet ${getNetworkId(srcIface.ip, srcIface.subnetMask)}, but no device answered ARP.`);
    }

    if (!deviceIds.has(destTarget.device.id)) {
      return defaultFail(`Destination host unreachable. ${destTarget.device.name} is on subnet ${getNetworkId(srcIface.ip, srcIface.subnetMask)}, but no physical or switch path connects them.`);
    }

    const forwardPath = pathMap.get(destTarget.device.id) || [sourceDevice.id, destTarget.device.id];
    recordSwitchMacLearning(clonedTopology, forwardPath);

    // Build packet trace
    packetTrace.push({
      id: `pkt-req-${Date.now()}`,
      sourceDeviceId: sourceDevice.id,
      destDeviceId: destTarget.device.id,
      sourceIp: srcIface.ip,
      destIp: destIp,
      sourceMac: srcIface.mac,
      destMac: destTarget.iface.mac,
      protocol: 'ICMP',
      type: 'request',
      currentDeviceId: sourceDevice.id,
      nextDeviceId: forwardPath[1],
      progress: 0,
      ttl: 64,
      status: 'in-flight'
    });

    packetTrace.push({
      id: `pkt-rep-${Date.now() + 1}`,
      sourceDeviceId: destTarget.device.id,
      destDeviceId: sourceDevice.id,
      sourceIp: destIp,
      destIp: srcIface.ip,
      sourceMac: destTarget.iface.mac,
      destMac: srcIface.mac,
      protocol: 'ICMP',
      type: 'reply',
      currentDeviceId: destTarget.device.id,
      nextDeviceId: forwardPath[forwardPath.length - 2],
      progress: 0,
      ttl: 64,
      status: 'delivered'
    });

    const hopNames = forwardPath.map(id => clonedTopology.devices.find(d => d.id === id)?.name || id);

    return {
      result: {
        host: targetDestination,
        ip: destIp,
        packetsSent: 4,
        packetsReceived: 4,
        packetLossPercent: 0,
        times: [2, 1, 2, 1],
        ttl: 64,
        hops: hopNames,
        success: true,
        explanation: `Reply from ${destIp}: bytes=32 time=2ms TTL=64. Direct local subnet communication succeeded via ${hopNames.join(' -> ')}.`
      },
      packetTrace,
      updatedTopology: clonedTopology
    };
  } else {
    // Remote subnet: Source requires Default Gateway configured
    if (!srcIface.gateway || !isValidIp(srcIface.gateway)) {
      return defaultFail(`Destination host unreachable. Destination IP ${destIp} is on a remote network, but ${sourceDevice.name} has no Default Gateway configured.`);
    }

    if (!isSameSubnet(srcIface.ip, srcIface.gateway, srcIface.subnetMask)) {
      return defaultFail(`Configuration Error: Default Gateway (${srcIface.gateway}) is not on the same local subnet as ${sourceDevice.name} (${srcIface.ip}/${srcIface.subnetMask}).`);
    }

    // Verify Default Gateway is reachable in local L2 domain
    const { deviceIds, pathMap } = getL2BroadcastDomain(sourceDevice.id, clonedTopology);
    const gatewayTarget = findDeviceByIp(srcIface.gateway, clonedTopology.devices);

    if (!gatewayTarget || !deviceIds.has(gatewayTarget.device.id)) {
      return defaultFail(`Request timed out. Default Gateway (${srcIface.gateway}) is unreachable or disconnected.`);
    }

    const pathToGateway = pathMap.get(gatewayTarget.device.id) || [sourceDevice.id, gatewayTarget.device.id];
    recordSwitchMacLearning(clonedTopology, pathToGateway);

    // Default Gateway router forwards packet to destination network
    const router = gatewayTarget.device;
    const destTarget = findDeviceByIp(destIp, clonedTopology.devices);

    if (!destTarget) {
      return defaultFail(`Request timed out. Default Gateway reached, but destination IP ${destIp} does not exist.`);
    }

    // Check if router has an interface on destTarget's subnet
    const routerEgress = router.interfaces.find(i => 
      i.status === 'up' && isSameSubnet(i.ip, destIp, i.subnetMask)
    );

    if (!routerEgress) {
      return defaultFail(`Destination net unreachable. Router ${router.name} has no route to network ${getNetworkId(destIp, '255.255.255.0')}.`);
    }

    // Check L2 reachability from router egress interface to destination device
    const routerL2 = getL2BroadcastDomain(router.id, clonedTopology);
    if (!routerL2.deviceIds.has(destTarget.device.id)) {
      return defaultFail(`Destination host unreachable. Router reached destination subnet, but target device ${destTarget.device.name} is disconnected.`);
    }

    const pathToDest = routerL2.pathMap.get(destTarget.device.id) || [router.id, destTarget.device.id];
    const fullPath = [...pathToGateway, ...pathToDest.slice(1)];
    const hopNames = fullPath.map(id => clonedTopology.devices.find(d => d.id === id)?.name || id);

    return {
      result: {
        host: targetDestination,
        ip: destIp,
        packetsSent: 4,
        packetsReceived: 4,
        packetLossPercent: 0,
        times: [8, 7, 7, 6],
        ttl: 63, // Decremented by 1 at router hop!
        hops: hopNames,
        success: true,
        explanation: `Reply from ${destIp}: bytes=32 time=7ms TTL=63. Inter-network routing succeeded via default gateway ${srcIface.gateway} (${router.name}).`
      },
      packetTrace,
      updatedTopology: clonedTopology
    };
  }
}

// Request DHCP IP address configuration from active DHCP server
export function requestDhcpConfiguration(
  clientDeviceId: string,
  topology: NetworkTopology
): { success: boolean; message: string; updatedTopology: NetworkTopology } {
  const cloned: NetworkTopology = JSON.parse(JSON.stringify(topology));
  const client = cloned.devices.find(d => d.id === clientDeviceId);

  if (!client) return { success: false, message: 'Device not found.', updatedTopology: cloned };

  const iface = client.interfaces[0];
  if (!iface) return { success: false, message: 'Device has no interfaces.', updatedTopology: cloned };

  // Search L2 broadcast domain for DHCP Server (server with dhcpPool or router with dhcpPool)
  const { deviceIds } = getL2BroadcastDomain(client.id, cloned);
  let dhcpServer: Device | null = null;

  for (const id of deviceIds) {
    const dev = cloned.devices.find(d => d.id === id);
    if (dev && dev.dhcpPool && dev.dhcpPool.enabled) {
      dhcpServer = dev;
      break;
    }
  }

  if (!dhcpServer || !dhcpServer.dhcpPool) {
    // Windows APIPA fallback (169.254.x.x)
    iface.isDhcp = true;
    iface.ip = '169.254.120.45';
    iface.subnetMask = '255.255.0.0';
    iface.gateway = '';
    iface.dns = '';
    return {
      success: false,
      message: 'DHCP failed. No DHCP server responded to DHCP Discover. Assigned APIPA address (169.254.120.45/16).',
      updatedTopology: cloned
    };
  }

  const pool = dhcpServer.dhcpPool;
  // Calculate next available IP from pool
  const startLong = ipToLong(pool.startIp);
  const endLong = ipToLong(pool.endIp);

  const usedIps = new Set(
    cloned.devices.flatMap(d => d.interfaces.map(i => i.ip)).filter(Boolean)
  );

  let allocatedIp = '';
  for (let current = startLong; current <= endLong; current++) {
    const candidate = longToIp(current);
    if (!usedIps.has(candidate)) {
      allocatedIp = candidate;
      break;
    }
  }

  if (!allocatedIp) {
    return {
      success: false,
      message: 'DHCP Pool exhausted. No available IP addresses left in pool.',
      updatedTopology: cloned
    };
  }

  iface.isDhcp = true;
  iface.ip = allocatedIp;
  iface.subnetMask = pool.subnetMask;
  iface.gateway = pool.gateway;
  iface.dns = pool.dns;

  pool.leases[iface.mac] = {
    mac: iface.mac,
    ip: allocatedIp,
    expires: Date.now() + pool.leaseTime * 1000
  };

  return {
    success: true,
    message: `DHCP request successful! Obtained IP: ${allocatedIp}, Mask: ${pool.subnetMask}, Gateway: ${pool.gateway}, DNS: ${pool.dns}`,
    updatedTopology: cloned
  };
}
