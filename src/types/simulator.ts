export type DeviceType = 
  | 'pc'
  | 'laptop'
  | 'server'
  | 'switch'
  | 'router'
  | 'wireless-router'
  | 'access-point';

export type CableType = 'straight-through' | 'crossover' | 'fiber' | 'wireless';

export interface DeviceInterface {
  id: string;
  name: string; // e.g. FastEthernet0, eth0, wlan0, ge0/0
  mac: string;
  ip: string;
  subnetMask: string;
  gateway?: string;
  dns?: string;
  isDhcp: boolean;
  status: 'up' | 'down';
  connectedTo?: {
    deviceId: string;
    interfaceId: string;
    cableId: string;
  };
}

export interface ArpEntry {
  ip: string;
  mac: string;
  interface: string;
  type: 'dynamic' | 'static';
}

export interface MacTableEntry {
  mac: string;
  port: string;
  vlan: number;
  timestamp: number;
}

export interface RouteEntry {
  destination: string;
  mask: string;
  gateway: string;
  interface: string;
  metric: number;
}

export interface DhcpPool {
  enabled: boolean;
  network: string;
  subnetMask: string;
  startIp: string;
  endIp: string;
  gateway: string;
  dns: string;
  leaseTime: number;
  leases: Record<string, { mac: string; ip: string; expires: number }>;
}

export interface DnsService {
  enabled: boolean;
  records: Record<string, string>; // hostname -> IP
}

export interface HttpService {
  enabled: boolean;
  siteTitle: string;
  htmlContent: string;
}

export interface WirelessConfig {
  ssid: string;
  security: 'open' | 'wpa2-psk' | 'wpa3-sae';
  password?: string;
  channel: number;
  band: '2.4GHz' | '5GHz';
}

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  x: number;
  y: number;
  interfaces: DeviceInterface[];
  // End-device or router state
  arpTable?: ArpEntry[];
  routingTable?: RouteEntry[];
  // Switch specific
  macTable?: MacTableEntry[];
  // Wireless / SOHO specific
  wireless?: WirelessConfig;
  // Server specific
  dhcpPool?: DhcpPool;
  dnsService?: DnsService;
  httpService?: HttpService;
}

export interface Cable {
  id: string;
  type: CableType;
  fromDeviceId: string;
  fromInterfaceId: string;
  toDeviceId: string;
  toInterfaceId: string;
  status: 'connected' | 'error';
}

export interface SimPacket {
  id: string;
  sourceDeviceId: string;
  destDeviceId: string;
  sourceIp: string;
  destIp: string;
  sourceMac: string;
  destMac: string;
  protocol: 'ICMP' | 'ARP' | 'DHCP' | 'DNS' | 'HTTP' | 'TCP' | 'UDP';
  type: 'request' | 'reply' | 'forward';
  currentDeviceId: string;
  nextDeviceId?: string;
  progress: number; // 0 to 1 along cable
  cableId?: string;
  ttl: number;
  payload?: any;
  status: 'in-flight' | 'delivered' | 'dropped';
  dropReason?: string;
}

export interface NetworkTopology {
  devices: Device[];
  cables: Cable[];
}

export interface PingResult {
  host: string;
  ip: string;
  packetsSent: number;
  packetsReceived: number;
  packetLossPercent: number;
  times: number[];
  ttl: number;
  hops: string[];
  success: boolean;
  explanation: string;
}

export interface TerminalOutput {
  id: string;
  type: 'input' | 'output' | 'error' | 'success' | 'info';
  text: string;
}
