import React, { useState } from 'react';
import type { InteractiveDiagramSpec } from '../../types/curriculum';
import { Layers, ArrowRight, Play, CheckCircle2 } from 'lucide-react';

interface InteractiveDiagramProps {
  spec: InteractiveDiagramSpec;
}

export const InteractiveDiagram: React.FC<InteractiveDiagramProps> = ({ spec }) => {
  const [selectedLayer, setSelectedLayer] = useState<number>(7);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [calcIp, setCalcIp] = useState('192.168.1.50');
  const [calcCidr, setCalcCidr] = useState(24);

  // Render diagram based on type
  if (spec.type === 'osi-stack') {
    const osiLayers = [
      { num: 7, name: 'Application', pdu: 'Data', protocols: 'HTTP, HTTPS, DNS, DHCP, SSH', desc: 'Direct network service interface for end-user applications.' },
      { num: 6, name: 'Presentation', pdu: 'Data', protocols: 'TLS, SSL, JPEG, ASCII', desc: 'Data formatting, syntax representation, encryption, and compression.' },
      { num: 5, name: 'Session', pdu: 'Data', protocols: 'RPC, NetBIOS, Sockets', desc: 'Dialog control and session management between applications.' },
      { num: 4, name: 'Transport', pdu: 'Segment / Datagram', protocols: 'TCP, UDP', desc: 'End-to-end communication, port addressing, segmentation, and flow control.' },
      { num: 3, name: 'Network', pdu: 'Packet', protocols: 'IPv4, IPv6, ICMP, ARP', desc: 'Logical addressing (IP) and best-path routing across different subnets.' },
      { num: 2, name: 'Data Link', pdu: 'Frame', protocols: 'Ethernet (802.3), Wi-Fi (802.11)', desc: 'Physical MAC addressing, local switch forwarding, and error detection (FCS).' },
      { num: 1, name: 'Physical', pdu: 'Bits', protocols: 'UTP Copper, Fiber, RF Radio', desc: 'Transmission of raw binary bits over electrical, optical, or radio media.' },
    ];

    const current = osiLayers.find(l => l.num === selectedLayer) || osiLayers[0];

    return (
      <div className="my-6 p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs shadow-lg">
        <div className="flex items-center gap-2 mb-3 text-cyan-400 font-semibold text-sm">
          <Layers className="w-4 h-4" />
          <span>{spec.title}</span>
        </div>
        <p className="text-slate-400 text-xs mb-4">{spec.description}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Layer buttons */}
          <div className="space-y-1.5">
            {osiLayers.map(layer => (
              <button
                key={layer.num}
                onClick={() => setSelectedLayer(layer.num)}
                className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition font-mono ${
                  selectedLayer === layer.num
                    ? 'bg-cyan-950 border border-cyan-500 text-cyan-200 shadow-sm'
                    : 'bg-slate-800/60 border border-slate-700/60 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-slate-900 flex items-center justify-center text-[10px] font-bold text-slate-400 border border-slate-700">
                    L{layer.num}
                  </span>
                  <span className="font-sans font-semibold text-xs">{layer.name}</span>
                </div>
                <span className="text-[10px] text-slate-400">{layer.pdu}</span>
              </button>
            ))}
          </div>

          {/* Layer Details Panel */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                <span className="text-sm font-bold text-cyan-300">
                  Layer {current.num}: {current.name}
                </span>
                <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 text-[10px] uppercase font-mono">
                  PDU: {current.pdu}
                </span>
              </div>
              <p className="text-slate-300 leading-relaxed mb-4 text-xs">
                {current.desc}
              </p>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                  Key Protocols:
                </span>
                <div className="mt-1 font-mono text-cyan-400 text-xs bg-slate-900 p-2 rounded border border-slate-800">
                  {current.protocols}
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-500 italic">
              Click any layer on the left to inspect its encapsulation duties.
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (spec.type === 'tcp-handshake') {
    const steps = [
      { step: 1, name: 'SYN', from: 'Client (Workstation)', to: 'Server (Port 80/443)', flag: 'SYN (Seq = 1000)', desc: 'Client asks server to open a synchronized session and proposes initial sequence number.' },
      { step: 2, name: 'SYN-ACK', from: 'Server', to: 'Client', flag: 'SYN + ACK (Seq = 5000, Ack = 1001)', desc: 'Server acknowledges client sequence and proposes its own server sequence number.' },
      { step: 3, name: 'ACK', from: 'Client', to: 'Server', flag: 'ACK (Seq = 1001, Ack = 5001)', desc: 'Client confirms server sequence. Handshake complete; connection state is ESTABLISHED!' },
    ];

    return (
      <div className="my-6 p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm">
            <Play className="w-4 h-4" />
            <span>{spec.title}</span>
          </div>
          <div className="flex items-center gap-1">
            {[1, 2, 3].map(s => (
              <button
                key={s}
                onClick={() => setActiveStep(s)}
                className={`px-2 py-0.5 rounded text-xs font-semibold transition ${
                  activeStep === s ? 'bg-cyan-500 text-black' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Step {s}
              </button>
            ))}
          </div>
        </div>
        <p className="text-slate-400 text-xs mb-4">{spec.description}</p>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-mono">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>[ CLIENT HOST ]</span>
            <span className="text-cyan-400">Step {activeStep}: {steps[activeStep - 1].name}</span>
            <span>[ REMOTE SERVER ]</span>
          </div>

          <div className="py-4 border-y border-slate-800/80 flex items-center justify-center">
            <div className="flex items-center gap-3 text-cyan-300 text-xs">
              <span className="font-semibold">{steps[activeStep - 1].from}</span>
              <ArrowRight className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span className="font-semibold">{steps[activeStep - 1].to}</span>
            </div>
          </div>

          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
            <div className="text-cyan-300 font-semibold mb-1">
              Packet Header: {steps[activeStep - 1].flag}
            </div>
            <div className="text-slate-300 text-xs font-sans">
              {steps[activeStep - 1].desc}
            </div>
          </div>

          <div className="flex justify-between pt-1">
            <button
              disabled={activeStep <= 1}
              onClick={() => setActiveStep(prev => Math.max(1, prev - 1))}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 rounded text-xs transition"
            >
              Previous Step
            </button>
            <button
              disabled={activeStep >= 3}
              onClick={() => setActiveStep(prev => Math.min(3, prev + 1))}
              className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white rounded text-xs transition"
            >
              Next Handshake Step
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (spec.type === 'dhcp-dora') {
    const doraSteps = [
      { step: 1, name: 'DISCOVER', proto: 'DHCP Discover (Broadcast)', src: '0.0.0.0:68', dst: '255.255.255.255:67', desc: 'Client broadcasts to local switch asking: "Are there any DHCP servers available?"' },
      { step: 2, name: 'OFFER', proto: 'DHCP Offer (Unicast/Bcast)', src: '192.168.1.1:67', dst: '192.168.1.100:68', desc: 'DHCP Server reserves an available IP and offers it to the client\'s MAC address.' },
      { step: 3, name: 'REQUEST', proto: 'DHCP Request (Broadcast)', src: '0.0.0.0:68', dst: '255.255.255.255:67', desc: 'Client formally requests the offered IP and declines any other competing offers.' },
      { step: 4, name: 'ACKNOWLEDGE', proto: 'DHCP ACK (Unicast)', src: '192.168.1.1:67', dst: '192.168.1.100:68', desc: 'Server confirms lease agreement with IP, Subnet Mask, Gateway, and DNS!' }
    ];

    return (
      <div className="my-6 p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm">
            <Play className="w-4 h-4" />
            <span>{spec.title}</span>
          </div>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4].map(s => (
              <button
                key={s}
                onClick={() => setActiveStep(s)}
                className={`px-2 py-0.5 rounded text-xs font-semibold transition ${
                  activeStep === s ? 'bg-cyan-500 text-black' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {doraSteps[s - 1].name[0]}
              </button>
            ))}
          </div>
        </div>
        <p className="text-slate-400 text-xs mb-4">{spec.description}</p>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-mono">
          <div className="text-cyan-400 font-bold text-xs">
            Step {activeStep} of 4: {doraSteps[activeStep - 1].name}
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-900 p-2.5 rounded border border-slate-800">
            <div><span className="text-slate-500">Source:</span> <span className="text-slate-200">{doraSteps[activeStep - 1].src}</span></div>
            <div><span className="text-slate-500">Destination:</span> <span className="text-slate-200">{doraSteps[activeStep - 1].dst}</span></div>
          </div>
          <div className="text-slate-300 font-sans text-xs">
            {doraSteps[activeStep - 1].desc}
          </div>
          <div className="flex justify-between pt-1">
            <button
              disabled={activeStep <= 1}
              onClick={() => setActiveStep(prev => Math.max(1, prev - 1))}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 rounded text-xs transition"
            >
              Previous
            </button>
            <button
              disabled={activeStep >= 4}
              onClick={() => setActiveStep(prev => Math.min(4, prev + 1))}
              className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white rounded text-xs transition"
            >
              Next DORA Step
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (spec.type === 'subnet-calculator') {
    const octets = calcIp.split('.').map(n => Math.max(0, Math.min(255, parseInt(n, 10) || 0)));
    while (octets.length < 4) octets.push(0);
    const ipInt = (((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0);
    const maskInt = calcCidr === 0 ? 0 : ((0xffffffff << (32 - calcCidr)) >>> 0);
    const netInt = (ipInt & maskInt) >>> 0;
    const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
    const toDotted = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
    const usableHosts = calcCidr >= 31 ? 0 : Math.pow(2, 32 - calcCidr) - 2;

    return (
      <div className="my-6 p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs shadow-lg">
        <div className="flex items-center gap-2 mb-2 text-cyan-400 font-semibold text-sm">
          <Layers className="w-4 h-4" />
          <span>{spec.title}</span>
        </div>
        <p className="text-slate-400 text-xs mb-4">{spec.description}</p>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-slate-400 text-[11px] mb-1">Test IPv4 Address:</label>
            <input
              type="text"
              value={calcIp}
              onChange={(e) => setCalcIp(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-100 font-mono"
            />
          </div>
          <div>
            <label className="block text-slate-400 text-[11px] mb-1">Prefix Length (/{calcCidr}):</label>
            <input
              type="range"
              min="8"
              max="30"
              value={calcCidr}
              onChange={(e) => setCalcCidr(parseInt(e.target.value, 10))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </div>
        </div>

        <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-slate-500">Subnet Mask:</span>
            <span className="text-cyan-300">{toDotted(maskInt)} (/{calcCidr})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Network ID:</span>
            <span className="text-emerald-400">{toDotted(netInt)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Broadcast Address:</span>
            <span className="text-amber-300">{toDotted(bcastInt)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Total Usable Host IPs:</span>
            <span className="text-slate-200">{usableHosts.toLocaleString()} hosts</span>
          </div>
        </div>
      </div>
    );
  }

  // Default fallback diagram
  return (
    <div className="my-6 p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs shadow-md">
      <div className="text-sm font-semibold text-cyan-400 mb-1">{spec.title}</div>
      <p className="text-slate-400 mb-3">{spec.description}</p>
      <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-slate-300 font-mono flex items-center justify-center gap-2">
        <CheckCircle2 className="w-4 h-4 text-cyan-400" />
        <span>Interactive diagram initialized for {spec.type}.</span>
      </div>
    </div>
  );
};
