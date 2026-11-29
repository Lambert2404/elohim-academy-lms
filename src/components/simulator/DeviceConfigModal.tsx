import React, { useState } from 'react';
import type { Device, NetworkTopology } from '../../types/simulator';
import { requestDhcpConfiguration } from '../../simulator/engine';
import { X, Terminal, Globe, Wifi, Server as ServerIcon, Network, Save, RefreshCw } from 'lucide-react';

interface DeviceConfigModalProps {
  device: Device;
  topology: NetworkTopology;
  onUpdateDevice: (updated: Device) => void;
  onUpdateTopology: (topology: NetworkTopology) => void;
  onClose: () => void;
  onOpenTerminal: (device: Device) => void;
}

export const DeviceConfigModal: React.FC<DeviceConfigModalProps> = ({
  device,
  topology,
  onUpdateDevice,
  onUpdateTopology,
  onClose,
  onOpenTerminal
}) => {
  const [activeTab, setActiveTab] = useState<'ip' | 'wireless' | 'services' | 'ports'>('ip');

  // Local state for IP settings
  const primaryIface = device.interfaces[0] || {
    id: 'iface-0',
    name: 'FastEthernet0',
    mac: '00:1A:2B:3C:4D:5E',
    ip: '',
    subnetMask: '255.255.255.0',
    gateway: '',
    dns: '',
    isDhcp: false,
    status: 'up'
  };

  const [deviceName, setDeviceName] = useState(device.name);
  const [isDhcp, setIsDhcp] = useState(primaryIface.isDhcp || false);
  const [ip, setIp] = useState(primaryIface.ip || '');
  const [subnetMask, setSubnetMask] = useState(primaryIface.subnetMask || '255.255.255.0');
  const [gateway, setGateway] = useState(primaryIface.gateway || '');
  const [dns, setDns] = useState(primaryIface.dns || '');
  const [status, setStatus] = useState<'up' | 'down'>(primaryIface.status || 'up');

  // Wireless state
  const [ssid, setSsid] = useState(device.wireless?.ssid || 'Elohim-WiFi');
  const [wirelessSecurity, setWirelessSecurity] = useState<'open' | 'wpa2-psk' | 'wpa3-sae'>(device.wireless?.security || 'wpa2-psk');
  const [password, setPassword] = useState(device.wireless?.password || 'ElohimSecure123');

  // Services state (for server)
  const [dhcpEnabled, setDhcpEnabled] = useState(device.dhcpPool?.enabled || false);
  const [dhcpStart, setDhcpStart] = useState(device.dhcpPool?.startIp || '192.168.1.50');
  const [dhcpEnd, setDhcpEnd] = useState(device.dhcpPool?.endIp || '192.168.1.100');
  const [dhcpGateway, setDhcpGateway] = useState(device.dhcpPool?.gateway || '192.168.1.1');
  const [dhcpDns, setDhcpDns] = useState(device.dhcpPool?.dns || '192.168.1.2');

  const [dnsEnabled, setDnsEnabled] = useState(device.dnsService?.enabled || false);
  const [dnsDomain, setDnsDomain] = useState('elohim.local');
  const [dnsIp, setDnsIp] = useState(ip || '192.168.1.50');
  const [dnsRecords, setDnsRecords] = useState<Record<string, string>>(device.dnsService?.records || { 'elohim.local': '192.168.1.50' });

  const [httpEnabled, setHttpEnabled] = useState(device.httpService?.enabled ?? true);
  const [siteTitle, setSiteTitle] = useState(device.httpService?.siteTitle || 'Elohim Academy Student Portal');

  // Message feedback
  const [notice, setNotice] = useState<string | null>(null);

  const handleSave = () => {
    const updatedDevice: Device = {
      ...device,
      name: deviceName,
      interfaces: [
        {
          ...primaryIface,
          isDhcp,
          ip: isDhcp ? primaryIface.ip : ip,
          subnetMask: isDhcp ? primaryIface.subnetMask : subnetMask,
          gateway: isDhcp ? primaryIface.gateway : gateway,
          dns: isDhcp ? primaryIface.dns : dns,
          status
        },
        ...device.interfaces.slice(1)
      ],
      wireless: {
        ssid,
        security: wirelessSecurity,
        password,
        channel: 6,
        band: '2.4GHz'
      },
      dhcpPool: {
        enabled: dhcpEnabled,
        network: '192.168.1.0',
        subnetMask: '255.255.255.0',
        startIp: dhcpStart,
        endIp: dhcpEnd,
        gateway: dhcpGateway,
        dns: dhcpDns,
        leaseTime: 86400,
        leases: device.dhcpPool?.leases || {}
      },
      dnsService: {
        enabled: dnsEnabled,
        records: dnsRecords
      },
      httpService: {
        enabled: httpEnabled,
        siteTitle,
        htmlContent: `<html><body><h1>${siteTitle}</h1><p>Welcome to Elohim Academy Network Services.</p></body></html>`
      }
    };

    onUpdateDevice(updatedDevice);
    setNotice('Configuration saved successfully!');
    setTimeout(() => setNotice(null), 3000);
  };

  const handleRequestDhcp = () => {
    const res = requestDhcpConfiguration(device.id, topology);
    onUpdateTopology(res.updatedTopology);
    const updated = res.updatedTopology.devices.find(d => d.id === device.id);
    if (updated && updated.interfaces[0]) {
      setIp(updated.interfaces[0].ip);
      setSubnetMask(updated.interfaces[0].subnetMask);
      setGateway(updated.interfaces[0].gateway || '');
      setDns(updated.interfaces[0].dns || '');
      setIsDhcp(true);
    }
    setNotice(res.message);
    setTimeout(() => setNotice(null), 4000);
  };

  const handleAddDnsRecord = () => {
    if (!dnsDomain || !dnsIp) return;
    setDnsRecords(prev => ({ ...prev, [dnsDomain.trim()]: dnsIp.trim() }));
    setDnsDomain('');
  };

  const handleRemoveDnsRecord = (domain: string) => {
    setDnsRecords(prev => {
      const copy = { ...prev };
      delete copy[domain];
      return copy;
    });
  };

  const isServer = device.type === 'server';
  const isSwitch = device.type === 'switch';
  const isWirelessCapable = device.type === 'laptop' || device.type === 'wireless-router' || device.type === 'access-point';
  const hasTerminal = device.type === 'pc' || device.type === 'laptop' || device.type === 'server' || device.type === 'router';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950/80 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-950/60 border border-cyan-800/60 text-cyan-400">
              {isServer ? <ServerIcon className="w-5 h-5" /> : isSwitch ? <Network className="w-5 h-5" /> : <Globe className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-sm font-semibold text-slate-100 focus:outline-none focus:border-cyan-500"
                />
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400 uppercase font-mono">
                  {device.type}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                Physical MAC: {primaryIface.mac}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasTerminal && (
              <button
                onClick={() => {
                  onClose();
                  onOpenTerminal(device);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition shadow-sm"
              >
                <Terminal className="w-3.5 h-3.5" />
                Open Terminal
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-6">
          <button
            onClick={() => setActiveTab('ip')}
            className={`px-4 py-2.5 text-xs font-medium border-b-2 transition ${
              activeTab === 'ip'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            IP Configuration
          </button>
          {isWirelessCapable && (
            <button
              onClick={() => setActiveTab('wireless')}
              className={`px-4 py-2.5 text-xs font-medium border-b-2 transition flex items-center gap-1.5 ${
                activeTab === 'wireless'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Wifi className="w-3.5 h-3.5" />
              Wireless Settings
            </button>
          )}
          {isServer && (
            <button
              onClick={() => setActiveTab('services')}
              className={`px-4 py-2.5 text-xs font-medium border-b-2 transition flex items-center gap-1.5 ${
                activeTab === 'services'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <ServerIcon className="w-3.5 h-3.5" />
              Services (DHCP / DNS / Web)
            </button>
          )}
          {isSwitch && (
            <button
              onClick={() => setActiveTab('ports')}
              className={`px-4 py-2.5 text-xs font-medium border-b-2 transition flex items-center gap-1.5 ${
                activeTab === 'ports'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              MAC Address Table
            </button>
          )}
        </div>

        {/* Notice feedback */}
        {notice && (
          <div className="mx-6 mt-3 p-2.5 rounded bg-cyan-950/80 border border-cyan-800/80 text-cyan-300 text-xs flex items-center justify-between">
            <span>{notice}</span>
            <button onClick={() => setNotice(null)} className="text-cyan-400 hover:text-white">✕</button>
          </div>
        )}

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {activeTab === 'ip' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700/60">
                <div>
                  <div className="text-xs font-medium text-slate-200">Port Status (Layer 1 Link)</div>
                  <div className="text-[11px] text-slate-400">Enable or disable the physical network adapter</div>
                </div>
                <button
                  type="button"
                  onClick={() => setStatus(status === 'up' ? 'down' : 'up')}
                  className={`px-3 py-1 rounded text-xs font-medium transition ${
                    status === 'up'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {status === 'up' ? 'Interface UP' : 'Interface DOWN'}
                </button>
              </div>

              {!isSwitch && (
                <>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-slate-300">IP Configuration Method</label>
                    <div className="flex items-center gap-6">
                      <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                        <input
                          type="radio"
                          name="ipMode"
                          checked={!isDhcp}
                          onChange={() => setIsDhcp(false)}
                          className="accent-cyan-500"
                        />
                        Static IP
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                        <input
                          type="radio"
                          name="ipMode"
                          checked={isDhcp}
                          onChange={() => setIsDhcp(true)}
                          className="accent-cyan-500"
                        />
                        DHCP (Dynamic IP)
                      </label>
                    </div>
                  </div>

                  {isDhcp ? (
                    <div className="p-4 rounded-lg bg-slate-800/40 border border-slate-700/60 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-medium text-slate-300">Dynamic IP Status:</div>
                          <div className="text-xs text-cyan-400 font-mono mt-0.5">
                            {primaryIface.ip ? `${primaryIface.ip} / ${primaryIface.subnetMask}` : 'No IP leased yet (Click Request)'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleRequestDhcp}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium transition"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Request DHCP Lease
                        </button>
                      </div>
                      {primaryIface.gateway && (
                        <div className="text-[11px] text-slate-400">
                          Leased Gateway: <span className="font-mono text-slate-200">{primaryIface.gateway}</span> | DNS: <span className="font-mono text-slate-200">{primaryIface.dns || 'None'}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          IPv4 Address
                        </label>
                        <input
                          type="text"
                          value={ip}
                          onChange={(e) => setIp(e.target.value)}
                          placeholder="e.g. 192.168.1.10"
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Subnet Mask
                        </label>
                        <input
                          type="text"
                          value={subnetMask}
                          onChange={(e) => setSubnetMask(e.target.value)}
                          placeholder="255.255.255.0"
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Default Gateway
                        </label>
                        <input
                          type="text"
                          value={gateway}
                          onChange={(e) => setGateway(e.target.value)}
                          placeholder="e.g. 192.168.1.1"
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          DNS Server
                        </label>
                        <input
                          type="text"
                          value={dns}
                          onChange={(e) => setDns(e.target.value)}
                          placeholder="e.g. 192.168.1.50"
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'wireless' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Wireless Network Name (SSID)
                </label>
                <input
                  type="text"
                  value={ssid}
                  onChange={(e) => setSsid(e.target.value)}
                  placeholder="e.g. ElohimAcademy-WiFi"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Security Authentication Mode
                </label>
                <select
                  value={wirelessSecurity}
                  onChange={(e) => setWirelessSecurity(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="wpa2-psk">WPA2-Personal (AES) - Recommended</option>
                  <option value="wpa3-sae">WPA3-Personal (SAE) - Modern</option>
                  <option value="open">Disabled / Open (Insecure)</option>
                </select>
              </div>

              {wirelessSecurity !== 'open' && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Pre-Shared Key (Passphrase)
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Wi-Fi password"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'services' && (
            <div className="space-y-6">
              {/* DHCP Server */}
              <div className="p-4 rounded-lg bg-slate-800/40 border border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span className="text-xs font-semibold text-slate-200 uppercase tracking-wide">
                      DHCP Service Pool
                    </span>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dhcpEnabled}
                      onChange={(e) => setDhcpEnabled(e.target.checked)}
                      className="accent-cyan-500 rounded"
                    />
                    Enable DHCP Server
                  </label>
                </div>

                {dhcpEnabled && (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div>
                      <span className="text-[11px] text-slate-400">Start IP:</span>
                      <input
                        type="text"
                        value={dhcpStart}
                        onChange={(e) => setDhcpStart(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400">End IP:</span>
                      <input
                        type="text"
                        value={dhcpEnd}
                        onChange={(e) => setDhcpEnd(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400">Default Gateway:</span>
                      <input
                        type="text"
                        value={dhcpGateway}
                        onChange={(e) => setDhcpGateway(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400">DNS Server:</span>
                      <input
                        type="text"
                        value={dhcpDns}
                        onChange={(e) => setDhcpDns(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* DNS Server */}
              <div className="p-4 rounded-lg bg-slate-800/40 border border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="text-xs font-semibold text-slate-200 uppercase tracking-wide">
                      DNS Service (Domain Name System)
                    </span>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dnsEnabled}
                      onChange={(e) => setDnsEnabled(e.target.checked)}
                      className="accent-cyan-500 rounded"
                    />
                    Enable DNS Server
                  </label>
                </div>

                {dnsEnabled && (
                  <div className="space-y-3 pt-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={dnsDomain}
                        onChange={(e) => setDnsDomain(e.target.value)}
                        placeholder="Domain (e.g. portal.local)"
                        className="flex-1 bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 font-mono"
                      />
                      <input
                        type="text"
                        value={dnsIp}
                        onChange={(e) => setDnsIp(e.target.value)}
                        placeholder="IPv4 (e.g. 192.168.1.50)"
                        className="w-36 bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100 font-mono"
                      />
                      <button
                        type="button"
                        onClick={handleAddDnsRecord}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-medium"
                      >
                        Add A-Record
                      </button>
                    </div>

                    <div className="bg-slate-900 rounded border border-slate-800 p-2 max-h-32 overflow-y-auto space-y-1">
                      {Object.entries(dnsRecords).length === 0 ? (
                        <div className="text-[11px] text-slate-500 italic">No DNS A-records configured.</div>
                      ) : (
                        Object.entries(dnsRecords).map(([domain, resolvedIp]) => (
                          <div key={domain} className="flex items-center justify-between text-xs font-mono py-1 px-2 hover:bg-slate-800/60 rounded">
                            <span className="text-cyan-300">{domain}</span>
                            <div className="flex items-center gap-3">
                              <span className="text-slate-300">{resolvedIp}</span>
                              <button
                                onClick={() => handleRemoveDnsRecord(domain)}
                                className="text-rose-400 hover:text-rose-300 text-xs"
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Web Server */}
              <div className="p-4 rounded-lg bg-slate-800/40 border border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-400" />
                    <span className="text-xs font-semibold text-slate-200 uppercase tracking-wide">
                      HTTP Web Service (Port 80)
                    </span>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={httpEnabled}
                      onChange={(e) => setHttpEnabled(e.target.checked)}
                      className="accent-cyan-500 rounded"
                    />
                    Enable Web Server
                  </label>
                </div>

                {httpEnabled && (
                  <div className="pt-2">
                    <label className="block text-[11px] text-slate-400 mb-1">Website Title:</label>
                    <input
                      type="text"
                      value={siteTitle}
                      onChange={(e) => setSiteTitle(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-100"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'ports' && (
            <div className="space-y-4">
              <div className="text-xs font-medium text-slate-300">
                Dynamic MAC Address Table (Layer 2 Switching Table)
              </div>
              <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-950/60 font-mono text-xs">
                <div className="grid grid-cols-4 bg-slate-800/80 p-2 text-slate-400 font-semibold border-b border-slate-800 text-[11px]">
                  <span>VLAN</span>
                  <span>MAC Address</span>
                  <span>Type</span>
                  <span>Port</span>
                </div>
                {device.macTable && device.macTable.length > 0 ? (
                  device.macTable.map((entry, idx) => (
                    <div key={idx} className="grid grid-cols-4 p-2 border-b border-slate-800/50 text-slate-200 hover:bg-slate-800/30">
                      <span>{entry.vlan}</span>
                      <span className="text-cyan-300">{entry.mac}</span>
                      <span>DYNAMIC</span>
                      <span className="text-emerald-400">{entry.port}</span>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-slate-500 italic text-xs">
                    MAC table is currently empty. Transmit frames (e.g. run ping between connected PCs) to trigger dynamic switch learning.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-950/80 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition shadow-md"
          >
            <Save className="w-4 h-4" />
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};
