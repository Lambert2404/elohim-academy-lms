import React, { useState } from 'react';
import type { CapturedPacket } from '../../types/thm';
import { sampleCapturedPackets } from '../../data/thmRoomsData';
import {
  Play,
  Square,
  RotateCcw,
  FileCode,
  Binary
} from 'lucide-react';

interface ThmWiresharkProps {
  customPackets?: CapturedPacket[];
}

export const ThmWireshark: React.FC<ThmWiresharkProps> = ({
  customPackets = sampleCapturedPackets
}) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [selectedPacketId, setSelectedPacketId] = useState<number>(3); // Default selected packet (TCP SYN)
  const [showStreamModal, setShowStreamModal] = useState(false);

  const packets = customPackets;

  // Filter logic
  const filteredPackets = packets.filter(p => {
    if (!activeFilter.trim()) return true;
    const q = activeFilter.trim().toLowerCase();
    return (
      p.protocol.toLowerCase().includes(q) ||
      p.source.toLowerCase().includes(q) ||
      p.destination.toLowerCase().includes(q) ||
      p.info.toLowerCase().includes(q)
    );
  });

  const selectedPacket = packets.find(p => p.id === selectedPacketId) || filteredPackets[0];

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveFilter(filterQuery);
  };

  const getProtocolRowColor = (protocol: string, isSelected: boolean) => {
    if (isSelected) return 'bg-blue-600 text-white';
    switch (protocol) {
      case 'HTTP':
        return 'bg-emerald-950/40 text-emerald-300 hover:bg-emerald-900/40';
      case 'TCP':
        return 'bg-cyan-950/40 text-cyan-300 hover:bg-cyan-900/40';
      case 'ICMP':
        return 'bg-pink-950/40 text-pink-300 hover:bg-pink-900/40';
      case 'ARP':
        return 'bg-amber-950/40 text-amber-300 hover:bg-amber-900/40';
      case 'DNS':
        return 'bg-indigo-950/40 text-indigo-300 hover:bg-indigo-900/40';
      default:
        return 'bg-slate-900 text-slate-300 hover:bg-slate-800';
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-200 font-mono text-xs overflow-hidden select-none">
      {/* Top Filter Bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-slate-400">
          <button title="Start Capture" className="p-1 hover:bg-slate-800 rounded text-emerald-400 transition">
            <Play className="w-3.5 h-3.5 fill-current" />
          </button>
          <button title="Stop Capture" className="p-1 hover:bg-slate-800 rounded text-rose-400 transition">
            <Square className="w-3.5 h-3.5 fill-current" />
          </button>
          <button title="Restart" onClick={() => setActiveFilter('')} className="p-1 hover:bg-slate-800 rounded text-slate-300 transition">
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Wireshark Display Filter Input */}
        <form onSubmit={handleApplyFilter} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Apply a display filter ... <Ctrl-/> (e.g. http, tcp, icmp, arp)"
              className="w-full px-3 py-1 bg-slate-950 border border-slate-700 rounded text-xs font-mono text-white placeholder-slate-500 focus:outline-hidden focus:border-cyan-400 focus:bg-slate-900"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs rounded transition"
          >
            Apply
          </button>
          {activeFilter && (
            <button
              type="button"
              onClick={() => {
                setActiveFilter('');
                setFilterQuery('');
              }}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded text-xs transition"
            >
              Clear
            </button>
          )}
        </form>

        {/* Follow TCP Stream */}
        <button
          onClick={() => setShowStreamModal(true)}
          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded text-xs transition border border-slate-700 font-bold"
        >
          Follow TCP Stream
        </button>
      </div>

      {/* Packet List Table */}
      <div className="flex-1 overflow-y-auto border-b border-slate-800">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-900/90 sticky top-0 border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="py-1.5 px-3 w-14">No.</th>
              <th className="py-1.5 px-3 w-24">Time</th>
              <th className="py-1.5 px-3 w-36">Source</th>
              <th className="py-1.5 px-3 w-36">Destination</th>
              <th className="py-1.5 px-3 w-20">Protocol</th>
              <th className="py-1.5 px-3 w-16">Length</th>
              <th className="py-1.5 px-3">Info</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40 text-[11px]">
            {filteredPackets.map((pkt) => {
              const isSelected = pkt.id === selectedPacketId;
              const rowClass = getProtocolRowColor(pkt.protocol, isSelected);

              return (
                <tr
                  key={pkt.id}
                  onClick={() => setSelectedPacketId(pkt.id)}
                  className={`cursor-pointer transition ${rowClass}`}
                >
                  <td className="py-1 px-3 font-mono">{pkt.id}</td>
                  <td className="py-1 px-3 font-mono">{pkt.time}</td>
                  <td className="py-1 px-3 font-mono">{pkt.source}</td>
                  <td className="py-1 px-3 font-mono">{pkt.destination}</td>
                  <td className="py-1 px-3 font-bold">{pkt.protocol}</td>
                  <td className="py-1 px-3 font-mono">{pkt.length}</td>
                  <td className="py-1 px-3 truncate max-w-md">{pkt.info}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Packet Inspector (Lower Half) */}
      {selectedPacket && (
        <div className="h-64 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800 bg-slate-950">
          {/* Packet Protocol Details Tree */}
          <div className="p-3 overflow-y-auto space-y-2 text-xs">
            <div className="font-bold text-slate-400 uppercase text-[10px] tracking-wider mb-1 flex items-center gap-1.5">
              <FileCode className="w-3.5 h-3.5 text-cyan-400" />
              <span>Packet #{selectedPacket.id} Protocol Layers</span>
            </div>

            <div className="p-2 bg-slate-900 border border-slate-800 rounded font-mono text-[11px] text-slate-300">
              <span className="text-slate-500">▶ Layer 2 (Data Link): </span>
              {selectedPacket.frameDetails.layer2}
            </div>

            <div className="p-2 bg-slate-900 border border-slate-800 rounded font-mono text-[11px] text-slate-300">
              <span className="text-slate-500">▶ Layer 3 (Network): </span>
              {selectedPacket.frameDetails.layer3}
            </div>

            <div className="p-2 bg-slate-900 border border-slate-800 rounded font-mono text-[11px] text-slate-300">
              <span className="text-slate-500">▶ Layer 4 (Transport): </span>
              {selectedPacket.frameDetails.layer4}
            </div>

            {selectedPacket.frameDetails.payload && (
              <div className="p-2 bg-cyan-950/30 border border-cyan-800/40 rounded font-mono text-[11px] text-cyan-300">
                <span className="text-slate-400 font-bold">▶ Layer 7 (Application Payload): </span>
                <p className="mt-1 whitespace-pre-wrap">{selectedPacket.frameDetails.payload}</p>
              </div>
            )}
          </div>

          {/* Hex Dump & Raw ASCII View */}
          <div className="p-3 overflow-y-auto space-y-1.5 bg-black/40">
            <div className="font-bold text-slate-400 uppercase text-[10px] tracking-wider mb-1 flex items-center gap-1.5">
              <Binary className="w-3.5 h-3.5 text-emerald-400" />
              <span>Raw Packet Bytes (Hex & ASCII Dump)</span>
            </div>

            <pre className="text-[11px] font-mono text-emerald-400/90 leading-relaxed overflow-x-auto p-2 bg-slate-950 rounded border border-slate-800">
              {selectedPacket.hexDump || `0000   00 50 56 c0 00 08 00 1a  2b 3c 4d 5e 08 00 45 00   .PV.....+<M^..E.
0010   00 34 fa 12 40 00 40 06  e1 29 0a 0a 0e 21 0a 0a   .4..@.@..)...!..
0020   b8 3e d3 ca 00 50 00 00  00 00 a0 02 fa f0 a4 dc   .>...P..........
0030   00 00 02 04 05 b4 01 03  03 08 01 01 04 02         ..............`}
            </pre>
          </div>
        </div>
      )}

      {/* Follow TCP Stream Modal */}
      {showStreamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-sm text-cyan-400">Wireshark — Follow TCP Stream #0</h3>
              <button onClick={() => setShowStreamModal(false)} className="text-slate-400 hover:text-white text-xs">
                Close (ESC)
              </button>
            </div>
            <div className="p-4 overflow-y-auto font-mono text-xs space-y-3 bg-slate-950">
              <div className="text-rose-400 whitespace-pre-wrap">
                {`GET / HTTP/1.1
Host: 10.10.184.62
User-Agent: Mozilla/5.0 (Kali Linux; Linux x86_64)
Accept: text/html,application/xhtml+xml
X-Secret-Auth-Token: ELOHIM{p4ck3t_sn1ff1ng_pr0t0c0l_3xp3rt}`}
              </div>
              <div className="text-blue-400 whitespace-pre-wrap">
                {`HTTP/1.1 200 OK
Date: Mon, 30 Nov 2026 20:20:00 GMT
Server: Apache/2.4.52 (Ubuntu)
Content-Type: text/html; charset=UTF-8

<html>
<head><title>Elohim Enterprise Gateway</title></head>
<body>
  <h1>Gateway Node Operational</h1>
  <!-- Flag: ELOHIM{w3lc0m3_t0_th3_g4t3w4y_2026} -->
</body>
</html>`}
              </div>
            </div>
            <div className="p-3 bg-slate-950 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setShowStreamModal(false)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs transition"
              >
                Close Stream
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
