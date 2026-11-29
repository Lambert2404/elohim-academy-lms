import React from 'react';
import type { DeviceType } from '../../types/simulator';
import { Monitor, Laptop, Server, Network, Route, Wifi, Radio } from 'lucide-react';

interface DeviceOption {
  type: DeviceType;
  label: string;
  category: 'End Devices' | 'Intermediary' | 'Wireless';
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

const deviceOptions: DeviceOption[] = [
  {
    type: 'pc',
    label: 'Standard PC',
    category: 'End Devices',
    icon: Monitor,
    description: 'Workstation host with Ethernet NIC'
  },
  {
    type: 'laptop',
    label: 'Laptop',
    category: 'End Devices',
    icon: Laptop,
    description: 'Mobile host with Ethernet & Wi-Fi NIC'
  },
  {
    type: 'server',
    label: 'Application Server',
    category: 'End Devices',
    icon: Server,
    description: 'Host providing DNS, DHCP & Web services'
  },
  {
    type: 'switch',
    label: '24-Port Switch',
    category: 'Intermediary',
    icon: Network,
    description: 'Layer 2 forwarding & MAC address learning'
  },
  {
    type: 'router',
    label: 'Network Router',
    category: 'Intermediary',
    icon: Route,
    description: 'Layer 3 gateway connecting different subnets'
  },
  {
    type: 'wireless-router',
    label: 'SOHO Wi-Fi Router',
    category: 'Wireless',
    icon: Wifi,
    description: 'Integrated Gateway, Switch & Wireless AP'
  },
  {
    type: 'access-point',
    label: 'Access Point',
    category: 'Wireless',
    icon: Radio,
    description: 'Autonomous 802.11 wireless bridge'
  }
];

interface DevicePaletteProps {
  onAddDevice: (type: DeviceType) => void;
  isConnectingCable: boolean;
  onCancelCable: () => void;
  cablingFromDeviceName?: string;
}

export const DevicePalette: React.FC<DevicePaletteProps> = ({
  onAddDevice,
  isConnectingCable,
  onCancelCable,
  cablingFromDeviceName
}) => {
  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full select-none">
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
          <h2 className="text-sm font-semibold tracking-wider text-slate-200 uppercase">
            Device Palette
          </h2>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Click or drag devices onto the workspace canvas
        </p>
      </div>

      {isConnectingCable && (
        <div className="p-3 mx-3 mt-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs">
          <div className="text-amber-300 font-medium">Connecting Cable...</div>
          <div className="text-slate-300 mt-0.5">
            Click target device to connect from <span className="font-semibold text-cyan-300">{cablingFromDeviceName}</span>
          </div>
          <button
            onClick={onCancelCable}
            className="mt-2 w-full py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs transition"
          >
            Cancel Cable Connection
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {['End Devices', 'Intermediary', 'Wireless'].map(cat => {
          const catDevices = deviceOptions.filter(d => d.category === cat);
          return (
            <div key={cat}>
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2 px-1">
                {cat}
              </div>
              <div className="space-y-1.5">
                {catDevices.map(device => {
                  const Icon = device.icon;
                  return (
                    <button
                      key={device.type}
                      onClick={() => onAddDevice(device.type)}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('device-type', device.type);
                      }}
                      className="w-full flex items-center gap-3 p-2.5 rounded-lg bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-cyan-500/50 text-left transition group cursor-grab active:cursor-grabbing"
                    >
                      <div className="p-2 rounded bg-slate-900 border border-slate-700/70 text-cyan-400 group-hover:text-cyan-300 group-hover:border-cyan-500/40 transition">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium text-slate-200 group-hover:text-white truncate">
                          {device.label}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {device.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 bg-slate-950/60 border-t border-slate-800/80 text-[11px] text-slate-400">
        <span className="font-semibold text-slate-300">Quick Tip:</span> Click a placed device to configure IP addresses or open the simulated command terminal.
      </div>
    </div>
  );
};
