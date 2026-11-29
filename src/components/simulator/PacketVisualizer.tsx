import React from 'react';
import type { SimPacket, Device } from '../../types/simulator';
import { Package, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';

interface PacketVisualizerProps {
  packets: SimPacket[];
  devices: Device[];
  onClear: () => void;
}

export const PacketVisualizer: React.FC<PacketVisualizerProps> = ({
  packets,
  devices,
  onClear
}) => {
  if (packets.length === 0) return null;

  const getDeviceName = (id: string) => devices.find(d => d.id === id)?.name || id;

  return (
    <div className="absolute bottom-4 right-4 z-20 w-96 max-h-72 bg-slate-900/95 border border-slate-700/80 rounded-xl shadow-2xl backdrop-blur-md flex flex-col overflow-hidden text-xs">
      <div className="flex items-center justify-between px-3 py-2 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold">
          <Package className="w-4 h-4" />
          <span>Packet Flow Inspector</span>
          <span className="px-1.5 py-0.2 rounded-full bg-cyan-950 text-cyan-300 text-[10px] font-mono border border-cyan-800">
            {packets.length}
          </span>
        </div>
        <button
          onClick={onClear}
          className="text-[11px] text-slate-400 hover:text-slate-200 transition"
        >
          Clear
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {packets.map((pkt) => {
          const isDelivered = pkt.status === 'delivered';
          return (
            <div
              key={pkt.id}
              className={`p-2.5 rounded-lg border transition ${
                isDelivered
                  ? 'bg-slate-800/80 border-emerald-500/30'
                  : 'bg-slate-800/40 border-cyan-500/30'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[11px] mb-1.5">
                <div className="flex items-center gap-1 text-slate-200 font-semibold">
                  <span>{getDeviceName(pkt.sourceDeviceId)}</span>
                  <ArrowRight className="w-3 h-3 text-cyan-400" />
                  <span>{getDeviceName(pkt.destDeviceId)}</span>
                </div>
                <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-semibold ${
                  pkt.protocol === 'ICMP' ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' :
                  pkt.protocol === 'ARP' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                  'bg-purple-950 text-purple-300 border border-purple-800'
                }`}>
                  {pkt.protocol} {pkt.type}
                </span>
              </div>

              {/* Layer 2 & 3 inspection */}
              <div className="grid grid-cols-2 gap-1 text-[10px] font-mono bg-slate-950/60 p-1.5 rounded border border-slate-800 text-slate-300">
                <div>
                  <span className="text-slate-500">L3 Src: </span>
                  <span className="text-slate-200">{pkt.sourceIp}</span>
                </div>
                <div>
                  <span className="text-slate-500">L3 Dst: </span>
                  <span className="text-slate-200">{pkt.destIp}</span>
                </div>
                <div className="truncate">
                  <span className="text-slate-500">L2 Src: </span>
                  <span className="text-slate-400">{pkt.sourceMac}</span>
                </div>
                <div className="truncate">
                  <span className="text-slate-500">L2 Dst: </span>
                  <span className="text-slate-400">{pkt.destMac}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5 px-0.5">
                <span>TTL: {pkt.ttl}</span>
                <span className="flex items-center gap-1">
                  {isDelivered ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400 font-medium">Delivered</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3 h-3 text-cyan-400 animate-spin" />
                      <span className="text-cyan-400 font-medium">In Transit</span>
                    </>
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
