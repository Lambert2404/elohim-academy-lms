import React, { useState, useRef } from 'react';
import type { Device, Cable, NetworkTopology, DeviceType, SimPacket } from '../../types/simulator';
import { DevicePalette } from './DevicePalette';
import { DeviceConfigModal } from './DeviceConfigModal';
import { TerminalModal } from './TerminalModal';
import { PacketVisualizer } from './PacketVisualizer';
import { simulatePing } from '../../simulator/engine';
import {
  Monitor,
  Laptop,
  Server,
  Network,
  Route,
  Wifi,
  Radio,
  Cable as CableIcon,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Trash2,
  Terminal as TerminalIcon,
  Settings
} from 'lucide-react';

interface SimulatorWorkspaceProps {
  topology: NetworkTopology;
  onUpdateTopology: (topology: NetworkTopology) => void;
  onRunValidation?: () => void;
  activeLabTitle?: string;
}

export const SimulatorWorkspace: React.FC<SimulatorWorkspaceProps> = ({
  topology,
  onUpdateTopology,
  onRunValidation,
  activeLabTitle
}) => {
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [configModalDevice, setConfigModalDevice] = useState<Device | null>(null);
  const [terminalDevice, setTerminalDevice] = useState<Device | null>(null);

  // Cable creation state
  const [isConnectingCable, setIsConnectingCable] = useState(false);
  const [cableSourceDeviceId, setCableSourceDeviceId] = useState<string | null>(null);

  // Packet animation state
  const [packetTrace, setPacketTrace] = useState<SimPacket[]>([]);
  const [quickPingTarget, setQuickPingTarget] = useState('');
  const [quickPingSource, setQuickPingSource] = useState<string>('');
  const [quickPingNotice, setQuickPingNotice] = useState<string | null>(null);

  // Dragging state
  const [draggingDeviceId, setDraggingDeviceId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoomLevel, setZoomLevel] = useState(1);

  const workspaceRef = useRef<HTMLDivElement>(null);

  // Add a new device
  const handleAddDevice = (type: DeviceType, dropX?: number, dropY?: number) => {
    const typeCount = topology.devices.filter(d => d.type === type).length + 1;
    let baseName = 'PC';
    if (type === 'laptop') baseName = 'Laptop';
    if (type === 'server') baseName = 'Server';
    if (type === 'switch') baseName = 'Switch';
    if (type === 'router') baseName = 'Router';
    if (type === 'wireless-router') baseName = 'WirelessRouter';
    if (type === 'access-point') baseName = 'AP';

    const newId = `dev-${Date.now()}`;
    const defaultX = dropX ?? 100 + (topology.devices.length % 5) * 120;
    const defaultY = dropY ?? 100 + Math.floor(topology.devices.length / 5) * 110;

    const randomHex = () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0');
    const mac = `00:1A:${randomHex()}:${randomHex()}:${randomHex()}:${randomHex()}`;

    const newDevice: Device = {
      id: newId,
      name: `${baseName}-${typeCount}`,
      type,
      x: defaultX,
      y: defaultY,
      interfaces: [
        {
          id: `${newId}-eth0`,
          name: type === 'router' ? 'GigabitEthernet0/0' : 'FastEthernet0',
          mac,
          ip: '',
          subnetMask: '255.255.255.0',
          gateway: '',
          dns: '',
          isDhcp: type === 'laptop' || type === 'pc',
          status: 'up'
        }
      ],
      macTable: type === 'switch' ? [] : undefined,
      wireless: (type === 'wireless-router' || type === 'access-point' || type === 'laptop') ? {
        ssid: 'Elohim-WiFi',
        security: 'wpa2-psk',
        password: 'ElohimSecurePass123',
        channel: 6,
        band: '2.4GHz'
      } : undefined,
      dhcpPool: type === 'server' || type === 'wireless-router' ? {
        enabled: type === 'wireless-router',
        network: '192.168.1.0',
        subnetMask: '255.255.255.0',
        startIp: '192.168.1.100',
        endIp: '192.168.1.200',
        gateway: '192.168.1.1',
        dns: '192.168.1.1',
        leaseTime: 86400,
        leases: {}
      } : undefined,
      dnsService: type === 'server' ? {
        enabled: false,
        records: { 'elohim.local': '192.168.1.50' }
      } : undefined,
      httpService: type === 'server' ? {
        enabled: true,
        siteTitle: 'Elohim Academy Intranet',
        htmlContent: '<h1>Elohim Academy Portal</h1>'
      } : undefined
    };

    onUpdateTopology({
      ...topology,
      devices: [...topology.devices, newDevice]
    });
  };

  // Device Dragging
  const handleMouseDownDevice = (e: React.MouseEvent, device: Device) => {
    if (isConnectingCable) return;
    e.stopPropagation();
    setSelectedDeviceId(device.id);
    setDraggingDeviceId(device.id);

    const rect = workspaceRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: (e.clientX - rect.left) / zoomLevel - device.x,
        y: (e.clientY - rect.top) / zoomLevel - device.y
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingDeviceId) return;
    const rect = workspaceRef.current?.getBoundingClientRect();
    if (!rect) return;

    const currentX = (e.clientX - rect.left) / zoomLevel - dragOffset.x;
    const currentY = (e.clientY - rect.top) / zoomLevel - dragOffset.y;

    const boundedX = Math.max(30, Math.min(rect.width / zoomLevel - 80, currentX));
    const boundedY = Math.max(30, Math.min(rect.height / zoomLevel - 80, currentY));

    onUpdateTopology({
      ...topology,
      devices: topology.devices.map(d =>
        d.id === draggingDeviceId ? { ...d, x: boundedX, y: boundedY } : d
      )
    });
  };

  const handleMouseUp = () => {
    setDraggingDeviceId(null);
  };

  // Cable Connection Flow
  const handleDeviceClick = (device: Device) => {
    if (isConnectingCable) {
      if (!cableSourceDeviceId) {
        setCableSourceDeviceId(device.id);
      } else if (cableSourceDeviceId === device.id) {
        // Clicked same device, cancel
        setCableSourceDeviceId(null);
        setIsConnectingCable(false);
      } else {
        // Complete connection
        const sourceDev = topology.devices.find(d => d.id === cableSourceDeviceId);
        if (!sourceDev) return;

        // Check if already connected
        const alreadyConnected = topology.cables.some(c =>
          (c.fromDeviceId === sourceDev.id && c.toDeviceId === device.id) ||
          (c.toDeviceId === sourceDev.id && c.fromDeviceId === device.id)
        );

        if (!alreadyConnected) {
          const newCable: Cable = {
            id: `cable-${Date.now()}`,
            type: 'straight-through',
            fromDeviceId: sourceDev.id,
            fromInterfaceId: sourceDev.interfaces[0]?.id || 'eth0',
            toDeviceId: device.id,
            toInterfaceId: device.interfaces[0]?.id || 'eth0',
            status: 'connected'
          };

          onUpdateTopology({
            ...topology,
            cables: [...topology.cables, newCable]
          });
        }

        setIsConnectingCable(false);
        setCableSourceDeviceId(null);
      }
    } else {
      setSelectedDeviceId(device.id);
    }
  };

  const handleDeleteDevice = (id: string) => {
    onUpdateTopology({
      devices: topology.devices.filter(d => d.id !== id),
      cables: topology.cables.filter(c => c.fromDeviceId !== id && c.toDeviceId !== id)
    });
    if (selectedDeviceId === id) setSelectedDeviceId(null);
  };

  const handleDeleteCable = (id: string) => {
    onUpdateTopology({
      ...topology,
      cables: topology.cables.filter(c => c.id !== id)
    });
  };

  // Quick Ping trigger
  const handleQuickPing = () => {
    if (!quickPingSource || !quickPingTarget.trim()) {
      setQuickPingNotice('Please select a source device and destination IP/Host.');
      return;
    }

    const { result, packetTrace: trace, updatedTopology } = simulatePing(
      quickPingSource,
      quickPingTarget.trim(),
      topology
    );

    onUpdateTopology(updatedTopology);
    setPacketTrace(trace);
    setQuickPingNotice(result.explanation);
    setTimeout(() => setQuickPingNotice(null), 6000);
  };

  const getDeviceIcon = (type: DeviceType) => {
    switch (type) {
      case 'pc': return Monitor;
      case 'laptop': return Laptop;
      case 'server': return Server;
      case 'switch': return Network;
      case 'router': return Route;
      case 'wireless-router': return Wifi;
      case 'access-point': return Radio;
      default: return Monitor;
    }
  };

  const sourceDeviceName = cableSourceDeviceId
    ? topology.devices.find(d => d.id === cableSourceDeviceId)?.name
    : undefined;

  return (
    <div className="flex-1 flex overflow-hidden bg-slate-950 select-none">
      {/* Left Device Palette */}
      <DevicePalette
        onAddDevice={handleAddDevice}
        isConnectingCable={isConnectingCable}
        onCancelCable={() => {
          setIsConnectingCable(false);
          setCableSourceDeviceId(null);
        }}
        cablingFromDeviceName={sourceDeviceName}
      />

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Control Bar */}
        <div className="h-12 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 z-10 shadow-sm">
          <div className="flex items-center gap-3">
            {activeLabTitle && (
              <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-xs">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span className="text-slate-300 font-medium truncate max-w-xs">{activeLabTitle}</span>
              </div>
            )}

            <button
              onClick={() => {
                setIsConnectingCable(!isConnectingCable);
                setCableSourceDeviceId(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                isConnectingCable
                  ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
            >
              <CableIcon className="w-3.5 h-3.5" />
              {isConnectingCable ? 'Cancel Cable Mode' : 'Connect Cable'}
            </button>

            <button
              onClick={() => onUpdateTopology({ devices: [], cables: [] })}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 hover:border-rose-800/60 text-slate-300 border border-slate-700 text-xs transition"
              title="Clear Canvas"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Canvas
            </button>
          </div>

          {/* Quick Ping Tool */}
          <div className="flex items-center gap-2">
            <div className="text-[11px] text-slate-400 font-medium hidden sm:inline">Quick Ping:</div>
            <select
              value={quickPingSource}
              onChange={(e) => setQuickPingSource(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="">Select Source Host...</option>
              {topology.devices
                .filter(d => d.type === 'pc' || d.type === 'laptop' || d.type === 'server')
                .map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.interfaces[0]?.ip || 'No IP'})</option>
                ))}
            </select>

            <input
              type="text"
              value={quickPingTarget}
              onChange={(e) => setQuickPingTarget(e.target.value)}
              placeholder="Target IP / Host"
              className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-200 w-32 font-mono focus:outline-none focus:border-cyan-500"
            />

            <button
              onClick={handleQuickPing}
              className="flex items-center gap-1 px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs font-semibold transition shadow-sm"
            >
              <Play className="w-3 h-3 fill-current" />
              Ping
            </button>

            {onRunValidation && (
              <button
                onClick={onRunValidation}
                className="ml-2 flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold transition shadow-sm"
              >
                Validate Lab
              </button>
            )}
          </div>

          {/* Zoom controls */}
          <div className="flex items-center gap-1 border-l border-slate-800 pl-3">
            <button
              onClick={() => setZoomLevel(prev => Math.max(0.6, prev - 0.1))}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono text-slate-400 w-8 text-center">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => setZoomLevel(prev => Math.min(1.6, prev + 0.1))}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoomLevel(1)}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition"
              title="Reset View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Ping status feedback notice */}
        {quickPingNotice && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-lg bg-slate-900/95 border border-cyan-500/50 shadow-xl text-xs text-cyan-200 font-mono max-w-xl text-center">
            {quickPingNotice}
          </div>
        )}

        {/* Interactive Canvas */}
        <div
          ref={workspaceRef}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onClick={() => {
            if (!isConnectingCable) setSelectedDeviceId(null);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const type = e.dataTransfer.getData('device-type') as DeviceType;
            if (type) {
              const rect = workspaceRef.current?.getBoundingClientRect();
              if (rect) {
                const dropX = (e.clientX - rect.left) / zoomLevel - 40;
                const dropY = (e.clientY - rect.top) / zoomLevel - 40;
                handleAddDevice(type, dropX, dropY);
              }
            }
          }}
          className="flex-1 w-full h-full relative overflow-hidden network-grid-pattern cursor-crosshair"
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: '0 0' }}
        >
          {/* SVG Layer for Cables and Animated Packets */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minWidth: 2000, minHeight: 2000 }}>
            <defs>
              <linearGradient id="cableGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>

            {topology.cables.map((cable) => {
              const dev1 = topology.devices.find(d => d.id === cable.fromDeviceId);
              const dev2 = topology.devices.find(d => d.id === cable.toDeviceId);
              if (!dev1 || !dev2) return null;

              const x1 = dev1.x + 36;
              const y1 = dev1.y + 36;
              const x2 = dev2.x + 36;
              const y2 = dev2.y + 36;

              return (
                <g key={cable.id} className="pointer-events-auto">
                  {/* Outer click hit area */}
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="transparent"
                    strokeWidth={16}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm('Delete this virtual cable?')) {
                        handleDeleteCable(cable.id);
                      }
                    }}
                  />
                  {/* Visible Cable */}
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#0284c7"
                    strokeWidth={3}
                    strokeDasharray={cable.type === 'wireless' ? '6 4' : undefined}
                    className="hover:stroke-cyan-400 transition"
                  />
                  {/* Link Status LEDs at ends */}
                  <circle cx={x1 + (x2 - x1) * 0.15} cy={y1 + (y2 - y1) * 0.15} r={3} fill="#10b981" />
                  <circle cx={x1 + (x2 - x1) * 0.85} cy={y1 + (y2 - y1) * 0.85} r={3} fill="#10b981" />

                  {/* Animated Packet Dots if packets active */}
                  {packetTrace.length > 0 && (
                    <circle
                      cx={(x1 + x2) / 2}
                      cy={(y1 + y2) / 2}
                      r={5}
                      fill="#38bdf8"
                      className="packet-glow"
                    />
                  )}
                </g>
              );
            })}

            {/* Connecting in-progress wire */}
            {isConnectingCable && cableSourceDeviceId && (
              (() => {
                const srcDev = topology.devices.find(d => d.id === cableSourceDeviceId);
                if (!srcDev) return null;
                return (
                  <circle
                    cx={srcDev.x + 36}
                    cy={srcDev.y + 36}
                    r={45}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    className="animate-spin"
                  />
                );
              })()
            )}
          </svg>

          {/* Render Devices */}
          {topology.devices.map((device) => {
            const Icon = getDeviceIcon(device.type);
            const isSelected = selectedDeviceId === device.id;
            const isCableSource = cableSourceDeviceId === device.id;
            const primaryIface = device.interfaces[0];
            const hasIp = primaryIface?.ip;

            return (
              <div
                key={device.id}
                style={{
                  left: `${device.x}px`,
                  top: `${device.y}px`,
                  transform: 'translate3d(0,0,0)'
                }}
                onMouseDown={(e) => handleMouseDownDevice(e, device)}
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeviceClick(device);
                }}
                className={`absolute w-20 flex flex-col items-center group cursor-pointer transition-shadow ${
                  isCableSource
                    ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-slate-900 rounded-xl'
                    : isSelected
                    ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-900 rounded-xl'
                    : ''
                }`}
              >
                {/* Device Icon Chassis */}
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition shadow-lg ${
                  device.type === 'switch' ? 'bg-indigo-950/90 border border-indigo-700/80 text-indigo-400' :
                  device.type === 'router' ? 'bg-amber-950/90 border border-amber-700/80 text-amber-400' :
                  device.type === 'server' ? 'bg-purple-950/90 border border-purple-700/80 text-purple-400' :
                  device.type === 'wireless-router' ? 'bg-emerald-950/90 border border-emerald-700/80 text-emerald-400' :
                  'bg-slate-900 border border-slate-700/80 text-cyan-400'
                } group-hover:scale-105 group-hover:shadow-cyan-500/20`}>
                  <Icon className="w-7 h-7" />

                  {/* Status LED */}
                  <div className={`absolute top-1 right-1 w-2 h-2 rounded-full ${
                    primaryIface?.status === 'up' ? 'bg-emerald-400 shadow-[0_0_6px_#10b981]' : 'bg-rose-500'
                  }`} />
                </div>

                {/* Device Label */}
                <div className="mt-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-800 text-[11px] font-semibold text-slate-100 text-center max-w-full truncate shadow-sm">
                  {device.name}
                </div>

                {/* Subtitle / IP Display */}
                {hasIp ? (
                  <div className="text-[10px] font-mono text-cyan-400 truncate max-w-full">
                    {primaryIface.ip}
                  </div>
                ) : (
                  <div className="text-[9px] font-mono text-slate-500">
                    {device.type === 'switch' ? 'Layer 2' : 'No IP'}
                  </div>
                )}

                {/* Hover Quick Action Buttons */}
                <div className="absolute -top-7 hidden group-hover:flex items-center gap-1 bg-slate-900/95 border border-slate-700 rounded-md p-1 shadow-xl z-20">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfigModalDevice(device);
                    }}
                    title="Configure Device"
                    className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-cyan-400 transition"
                  >
                    <Settings className="w-3.5 h-3.5" />
                  </button>

                  {(device.type === 'pc' || device.type === 'laptop' || device.type === 'server' || device.type === 'router') && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setTerminalDevice(device);
                      }}
                      title="Open Terminal"
                      className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-cyan-400 transition"
                    >
                      <TerminalIcon className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteDevice(device.id);
                    }}
                    title="Remove Device"
                    className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Empty State Banner */}
          {topology.devices.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 pointer-events-none">
              <div className="w-16 h-16 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-center mb-3 text-slate-500">
                <Network className="w-8 h-8" />
              </div>
              <div className="text-sm font-semibold text-slate-400">Network Simulation Workspace is Empty</div>
              <div className="text-xs text-slate-500 mt-1 max-w-sm text-center">
                Select devices from the Device Palette on the left or drag them onto this grid to begin designing your network.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Packet Visualizer Floating Inspector */}
      <PacketVisualizer
        packets={packetTrace}
        devices={topology.devices}
        onClear={() => setPacketTrace([])}
      />

      {/* Device Configuration Modal */}
      {configModalDevice && (
        <DeviceConfigModal
          device={configModalDevice}
          topology={topology}
          onUpdateDevice={(updated) => {
            onUpdateTopology({
              ...topology,
              devices: topology.devices.map(d => d.id === updated.id ? updated : d)
            });
            setConfigModalDevice(updated);
          }}
          onUpdateTopology={onUpdateTopology}
          onClose={() => setConfigModalDevice(null)}
          onOpenTerminal={(dev) => setTerminalDevice(dev)}
        />
      )}

      {/* Host Terminal Modal */}
      {terminalDevice && (
        <TerminalModal
          device={terminalDevice}
          topology={topology}
          onUpdateTopology={onUpdateTopology}
          onClose={() => setTerminalDevice(null)}
        />
      )}
    </div>
  );
};
