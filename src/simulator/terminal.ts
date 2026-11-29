import type {
  Device,
  NetworkTopology,
  TerminalOutput
} from '../types/simulator';
import { simulatePing } from './engine';

export function executeTerminalCommand(
  rawCommand: string,
  device: Device,
  topology: NetworkTopology,
  history: TerminalOutput[]
): {
  outputs: TerminalOutput[];
  updatedTopology: NetworkTopology;
  shouldClear?: boolean;
} {
  const trimmed = rawCommand.trim();
  if (!trimmed) {
    return { outputs: history, updatedTopology: topology };
  }

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  const inputLine: TerminalOutput = {
    id: `cmd-${Date.now()}`,
    type: 'input',
    text: `C:\\Users\\student> ${trimmed}`
  };

  if (cmd === 'clear' || cmd === 'cls') {
    return { outputs: [], updatedTopology: topology, shouldClear: true };
  }

  const resultOutputs: TerminalOutput[] = [inputLine];

  if (cmd === 'help') {
    resultOutputs.push({
      id: `out-${Date.now()}-1`,
      type: 'info',
      text: [
        'Elohim Academy Network Diagnostic Shell [Version 1.0.0]',
        'Supported network diagnostic commands:',
        '',
        '  ipconfig           Display current IP configuration for all adapters',
        '  ipconfig /all      Display detailed adapter information including MAC address',
        '  ping <target>      Test Layer 3 connectivity and latency to remote IPv4 host',
        '  tracert <target>   Trace the route and intermediate hops to remote destination',
        '  arp -a             Display the ARP address resolution table (IP-to-MAC mapping)',
        '  nslookup <domain>  Query the configured DNS server for hostname resolution',
        '  clear              Clear the terminal screen',
        '  help               Display this help reference guide'
      ].join('\n')
    });
    return { outputs: [...history, ...resultOutputs], updatedTopology: topology };
  }

  if (cmd === 'ipconfig') {
    const isAll = args.includes('/all') || args.includes('-all');
    const primaryIface = device.interfaces[0];

    const lines: string[] = [
      '',
      'Windows IP Configuration',
      '',
      `Ethernet adapter ${primaryIface?.name || 'Ethernet0'}:`,
      ''
    ];

    if (isAll) {
      lines.push(
        `   Host Name . . . . . . . . . . . . : ${device.name}`,
        `   Device Type . . . . . . . . . . . : ${device.type.toUpperCase()}`,
        `   Physical Address. . . . . . . . . : ${primaryIface?.mac || '00:00:00:00:00:00'}`,
        `   DHCP Enabled. . . . . . . . . . . : ${primaryIface?.isDhcp ? 'Yes' : 'No'}`
      );
    }

    if (primaryIface && primaryIface.ip) {
      lines.push(
        `   IPv4 Address. . . . . . . . . . . : ${primaryIface.ip}`,
        `   Subnet Mask . . . . . . . . . . . : ${primaryIface.subnetMask || '255.255.255.0'}`,
        `   Default Gateway . . . . . . . . . : ${primaryIface.gateway || 'Not configured'}`
      );
      if (isAll) {
        lines.push(`   DNS Servers . . . . . . . . . . . : ${primaryIface.dns || 'Not configured'}`);
      }
    } else {
      lines.push(
        '   Media State . . . . . . . . . . . : Media disconnected or unconfigured',
        '   IPv4 Address. . . . . . . . . . . : 0.0.0.0',
        '   Subnet Mask . . . . . . . . . . . : 0.0.0.0'
      );
    }

    resultOutputs.push({
      id: `out-${Date.now()}`,
      type: 'output',
      text: lines.join('\n')
    });

    return { outputs: [...history, ...resultOutputs], updatedTopology: topology };
  }

  if (cmd === 'ping') {
    if (args.length === 0) {
      resultOutputs.push({
        id: `out-${Date.now()}`,
        type: 'error',
        text: 'Usage: ping [-t] [-a] [-n count] target_name'
      });
      return { outputs: [...history, ...resultOutputs], updatedTopology: topology };
    }

    const target = args[args.length - 1];
    const { result, updatedTopology } = simulatePing(device.id, target, topology);

    const lines: string[] = [
      '',
      `Pinging ${result.host} [${result.ip}] with 32 bytes of data:`,
      ''
    ];

    if (result.success) {
      for (let i = 0; i < result.packetsSent; i++) {
        const time = result.times[i] || 2;
        lines.push(`Reply from ${result.ip}: bytes=32 time=${time}ms TTL=${result.ttl}`);
      }
      lines.push(
        '',
        `Ping statistics for ${result.ip}:`,
        `    Packets: Sent = ${result.packetsSent}, Received = ${result.packetsReceived}, Lost = 0 (0% loss),`,
        'Approximate round trip times in milli-seconds:',
        `    Minimum = 1ms, Maximum = 4ms, Average = 2ms`
      );
      resultOutputs.push({
        id: `out-${Date.now()}`,
        type: 'success',
        text: lines.join('\n')
      });
    } else {
      for (let i = 0; i < result.packetsSent; i++) {
        lines.push(result.explanation.includes('timed out') ? 'Request timed out.' : result.explanation);
      }
      lines.push(
        '',
        `Ping statistics for ${result.ip}:`,
        `    Packets: Sent = ${result.packetsSent}, Received = 0, Lost = ${result.packetsSent} (100% loss)`
      );
      resultOutputs.push({
        id: `out-${Date.now()}`,
        type: 'error',
        text: lines.join('\n')
      });
    }

    return { outputs: [...history, ...resultOutputs], updatedTopology };
  }

  if (cmd === 'tracert' || cmd === 'traceroute') {
    if (args.length === 0) {
      resultOutputs.push({
        id: `out-${Date.now()}`,
        type: 'error',
        text: 'Usage: tracert [-d] target_name'
      });
      return { outputs: [...history, ...resultOutputs], updatedTopology: topology };
    }

    const target = args[args.length - 1];
    const { result, updatedTopology } = simulatePing(device.id, target, topology);

    const lines: string[] = [
      '',
      `Tracing route to ${result.host} [${result.ip}] over a maximum of 30 hops:`,
      ''
    ];

    if (result.success && result.hops.length > 0) {
      result.hops.forEach((hopName, index) => {
        const hopDev = topology.devices.find(d => d.name === hopName);
        const hopIp = hopDev?.interfaces[0]?.ip || '192.168.1.1';
        lines.push(`  ${index + 1}     1 ms     1 ms     1 ms  ${hopName} [${hopIp}]`);
      });
      lines.push('', 'Trace complete.');
      resultOutputs.push({
        id: `out-${Date.now()}`,
        type: 'success',
        text: lines.join('\n')
      });
    } else {
      lines.push(
        '  1     *        *        *     Request timed out.',
        '',
        `Trace failed. ${result.explanation}`
      );
      resultOutputs.push({
        id: `out-${Date.now()}`,
        type: 'error',
        text: lines.join('\n')
      });
    }

    return { outputs: [...history, ...resultOutputs], updatedTopology };
  }

  if (cmd === 'arp') {
    if (!args.includes('-a') && !args.includes('/a')) {
      resultOutputs.push({
        id: `out-${Date.now()}`,
        type: 'error',
        text: 'Usage: arp -a (Displays current ARP entries)'
      });
      return { outputs: [...history, ...resultOutputs], updatedTopology: topology };
    }

    const primaryIface = device.interfaces[0];
    const ifaceIp = primaryIface?.ip && primaryIface.ip !== '' ? primaryIface.ip : '0.0.0.0';

    const lines: string[] = [
      '',
      `Interface: ${ifaceIp} --- 0x1`,
      '  Internet Address      Physical Address      Type'
    ];

    // Find known neighbor devices in same broadcast domain
    topology.devices.forEach(d => {
      if (d.id !== device.id && d.interfaces[0]?.ip) {
        lines.push(`  ${d.interfaces[0].ip.padEnd(20)}  ${d.interfaces[0].mac.padEnd(20)}  dynamic`);
      }
    });

    lines.push(`  224.0.0.22           01-00-5e-00-00-16     static`);
    lines.push(`  255.255.255.255       ff-ff-ff-ff-ff-ff     static`);

    resultOutputs.push({
      id: `out-${Date.now()}`,
      type: 'output',
      text: lines.join('\n')
    });

    return { outputs: [...history, ...resultOutputs], updatedTopology: topology };
  }

  if (cmd === 'nslookup') {
    if (args.length === 0) {
      resultOutputs.push({
        id: `out-${Date.now()}`,
        type: 'error',
        text: 'Usage: nslookup <domain_name>'
      });
      return { outputs: [...history, ...resultOutputs], updatedTopology: topology };
    }

    const domain = args[0];
    const dnsServerIp = device.interfaces[0]?.dns || '192.168.1.50';

    const dnsServer = topology.devices.find(d =>
      d.interfaces.some(i => i.ip === dnsServerIp) && d.dnsService?.enabled
    );

    const lines: string[] = [
      `Server:  ${dnsServer?.name || 'UnKnown'}`,
      `Address: ${dnsServerIp}`,
      ''
    ];

    if (dnsServer?.dnsService?.records[domain]) {
      lines.push(
        'Non-authoritative answer:',
        `Name:    ${domain}`,
        `Address: ${dnsServer.dnsService.records[domain]}`
      );
      resultOutputs.push({
        id: `out-${Date.now()}`,
        type: 'success',
        text: lines.join('\n')
      });
    } else {
      lines.push(`*** ${dnsServerIp} can't find ${domain}: Non-existent domain`);
      resultOutputs.push({
        id: `out-${Date.now()}`,
        type: 'error',
        text: lines.join('\n')
      });
    }

    return { outputs: [...history, ...resultOutputs], updatedTopology: topology };
  }

  // Unknown command
  resultOutputs.push({
    id: `out-${Date.now()}`,
    type: 'error',
    text: `'${cmd}' is not recognized as an internal or external command, operable program or batch file. Type 'help' for available commands.`
  });

  return { outputs: [...history, ...resultOutputs], updatedTopology: topology };
}
