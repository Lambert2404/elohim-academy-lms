import React, { useState } from 'react';
import { InteractiveDiagram } from './InteractiveDiagram';
import { Shield, Network, Code2, Lock, MailWarning, ArrowRight, Play, RotateCcw } from 'lucide-react';

interface InteractiveVisualModelsProps {
  defaultDomain?: 'networking' | 'cybersecurity' | 'programming';
}

export const InteractiveVisualModels: React.FC<InteractiveVisualModelsProps> = ({
  defaultDomain = 'networking'
}) => {
  const [domain, setDomain] = useState<'networking' | 'cybersecurity' | 'programming'>(defaultDomain);

  // Networking model switcher
  const [netModel, setNetModel] = useState<'osi-stack' | 'tcp-handshake' | 'dhcp-dora' | 'subnet-calculator' | 'vlan-routing'>('osi-stack');

  // Cybersecurity firewall rule simulator
  const [fwPort, setFwPort] = useState<number>(443);
  const [fwSource, setFwSource] = useState<'internal' | 'external'>('external');
  const [secTab, setSecTab] = useState<'firewall' | 'auth' | 'phishing' | 'encryption' | 'incident'>('firewall');

  // Programming execution loop tracer
  const [loopStep, setLoopStep] = useState<number>(0);
  const [progTab, setProgTab] = useState<'loop' | 'memory' | 'oop'>('loop');

  const samplePorts = [22, 80, 443, 3389];
  const firewallAllowed = fwPort === 443 || (fwSource === 'internal' && fwPort === 80);

  return (
    <div className="space-y-4">
      {/* Domain Selector */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'networking' as const, label: 'Networking Models', icon: Network },
          { id: 'cybersecurity' as const, label: 'Cybersecurity Models', icon: Shield },
          { id: 'programming' as const, label: 'Programming Execution', icon: Code2 }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setDomain(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                domain === item.id
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* NETWORKING MODELS */}
      {domain === 'networking' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'osi-stack' as const, label: 'OSI 7-Layer Encapsulation' },
              { id: 'tcp-handshake' as const, label: 'TCP 3-Way Handshake' },
              { id: 'dhcp-dora' as const, label: 'DHCP DORA' },
              { id: 'subnet-calculator' as const, label: 'IPv4 Subnetting Lab' },
              { id: 'vlan-routing' as const, label: 'VLAN & Inter-VLAN Routing' }
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setNetModel(m.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  netModel === m.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {netModel === 'vlan-routing' ? (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
              <div className="font-bold text-cyan-300 text-sm">VLAN 802.1Q Trunking &amp; Router-on-a-Stick</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-sky-800/50 space-y-1">
                  <div className="font-bold text-sky-400">VLAN 10 (Staff)</div>
                  <div className="font-mono text-[11px] text-slate-300">Subnet: 192.168.10.0/24</div>
                  <div className="font-mono text-[11px] text-slate-400">GW: 192.168.10.1</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-teal-800/50 space-y-1">
                  <div className="font-bold text-teal-400">802.1Q Trunk Link</div>
                  <div className="font-mono text-[11px] text-slate-300">Carries Tagged Frames</div>
                  <div className="font-mono text-[11px] text-slate-400">Tags: ID 10 &amp; ID 20</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-purple-800/50 space-y-1">
                  <div className="font-bold text-purple-400">VLAN 20 (Labs)</div>
                  <div className="font-mono text-[11px] text-slate-300">Subnet: 192.168.20.0/24</div>
                  <div className="font-mono text-[11px] text-slate-400">GW: 192.168.20.1</div>
                </div>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Hosts on VLAN 10 cannot reach VLAN 20 directly at Layer 2. Traffic travels across the 802.1Q trunk to the Layer 3 router subinterface (<code className="text-cyan-300">G0/0.10</code> → <code className="text-cyan-300">G0/0.20</code>), where ACLs can inspect or restrict cross-VLAN access.
              </p>
            </div>
          ) : (
            <InteractiveDiagram
              spec={{
                type: netModel,
                title:
                  netModel === 'osi-stack'
                    ? 'OSI 7-Layer Protocol Model'
                    : netModel === 'tcp-handshake'
                    ? 'TCP 3-Way Connection Handshake'
                    : netModel === 'dhcp-dora'
                    ? 'DHCP Automatic IP Lease (DORA)'
                    : 'Interactive IPv4 CIDR & Subnet Calculator',
                description: 'Click interactive steps or sliders below to inspect real protocol mechanics.'
              }}
            />
          )}
        </div>
      )}

      {/* CYBERSECURITY MODELS */}
      {domain === 'cybersecurity' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'firewall' as const, label: 'Firewall Packet Filter' },
              { id: 'auth' as const, label: 'Auth & Session Flow' },
              { id: 'phishing' as const, label: 'Phishing Verification' },
              { id: 'encryption' as const, label: 'TLS Encryption' },
              { id: 'incident' as const, label: 'Incident Response' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setSecTab(t.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  secTab === t.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {secTab === 'firewall' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
              <div className="font-bold text-teal-300 text-sm">Interactive Stateful Firewall Rule Evaluator</div>
              <div className="flex flex-wrap gap-4 items-center">
                <div>
                  <span className="text-slate-400 block mb-1 text-[11px]">Packet Origin:</span>
                  <div className="flex gap-1.5">
                    {(['external', 'internal'] as const).map(src => (
                      <button
                        key={src}
                        onClick={() => setFwSource(src)}
                        className={`px-3 py-1 rounded-lg capitalize font-semibold ${
                          fwSource === src ? 'bg-cyan-600 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'
                        }`}
                      >
                        {src}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1 text-[11px]">Destination TCP Port:</span>
                  <div className="flex gap-1.5">
                    {[22, 80, 443, 3389].map(p => (
                      <button
                        key={p}
                        onClick={() => setFwPort(p)}
                        className={`px-3 py-1 rounded-lg font-mono font-bold ${
                          fwPort === p ? 'bg-cyan-600 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className={`p-3.5 rounded-xl border flex items-center justify-between ${
                firewallAllowed ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300' : 'bg-rose-950/30 border-rose-500/40 text-rose-300'
              }`}>
                <span>
                  Packet from <strong>{fwSource.toUpperCase()}</strong> → Port <strong>{fwPort}</strong>
                </span>
                <span className="font-mono font-extrabold">
                  {firewallAllowed ? 'ALLOW (Matched Policy)' : 'DROP (Default Deny)'}
                </span>
              </div>
            </div>
          )}

          {secTab === 'auth' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
              <div className="font-bold text-teal-300 text-sm flex items-center gap-2">
                <Lock className="w-4 h-4" /> Token &amp; Role-Based Authorization Flow
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-center">
                {[
                  '1. Credentials Verified (Hashed + Salted)',
                  '2. MFA / OTP Second Factor Check',
                  '3. Signed Short-Lived Session Issued',
                  '4. Server Validates Role Claim per Request'
                ].map(step => (
                  <div key={step} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-medium">
                    {step}
                  </div>
                ))}
              </div>
            </div>
          )}

          {secTab === 'phishing' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
              <div className="font-bold text-amber-300 text-sm flex items-center gap-2">
                <MailWarning className="w-4 h-4" /> Phishing Inspection Checklist
              </div>
              <ul className="space-y-1.5 text-slate-300 list-disc pl-4">
                <li><strong>Sender Domain Mismatch:</strong> Display name says &quot;IT Helpdesk&quot; while SMTP domain is lookalike <code className="text-amber-300">support-el0him.example</code>.</li>
                <li><strong>SPF / DKIM Failure:</strong> Inspect <code className="text-cyan-300">Authentication-Results</code> header before trusting attachments.</li>
                <li><strong>Urgency &amp; Redirect URLs:</strong> Hover URLs to inspect the true destination domain before submitting credentials.</li>
              </ul>
            </div>
          )}

          {secTab === 'encryption' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs text-slate-300">
              <div className="font-bold text-teal-300 text-sm">HTTPS / TLS 1.3 Hybrid Encryption</div>
              <p>Plaintext + Asymmetric Key Exchange (ECDHE) → Ephemeral Shared Secret → Symmetric AES-256-GCM Ciphertext + Authentication Tag.</p>
            </div>
          )}

          {secTab === 'incident' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs text-slate-300">
              <div className="font-bold text-teal-300 text-sm">NIST Incident Response Lifecycle</div>
              <div className="flex flex-wrap items-center gap-2 pt-1 font-semibold">
                {['Preparation', 'Detection & Analysis', 'Containment, Eradication & Recovery', 'Post-Incident Lessons Learned'].map((s, i) => (
                  <React.Fragment key={s}>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300">{s}</span>
                    {i < 3 && <ArrowRight className="w-3.5 h-3.5 text-slate-500" />}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PROGRAMMING EXECUTION */}
      {domain === 'programming' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'loop' as const, label: 'Loop Stepper' },
              { id: 'memory' as const, label: 'Variables & Memory' },
              { id: 'oop' as const, label: 'OOP Classes & Objects' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setProgTab(t.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  progTab === t.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {progTab === 'loop' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-300 text-sm">Step-by-Step Python Loop Execution</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLoopStep(s => (s + 1) % samplePorts.length)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
                  >
                    <Play className="w-3 h-3" /> Step Iteration
                  </button>
                  <button
                    onClick={() => setLoopStep(0)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>
              </div>
              <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-cyan-300">
{`ports = [22, 80, 443, 3389]
for idx, port in enumerate(ports):
    print(f"Scanning port {port}")`}
              </pre>
              <div className="p-3 rounded-xl bg-slate-950 border border-indigo-500/30 font-mono text-emerald-300">
                Iteration #{loopStep + 1}: idx={loopStep}, port={samplePorts[loopStep]} → Output: &quot;Scanning port {samplePorts[loopStep]}&quot;
              </div>
            </div>
          )}

          {progTab === 'memory' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs text-slate-300">
              <div className="font-bold text-indigo-300 text-sm">Variables &amp; Reference Binding</div>
              <p>Primitive integers/strings bind immutable values, while mutable lists/dictionaries point multiple references to the same heap structure unless copied explicitly (<code className="text-cyan-300">list.copy()</code>).</p>
            </div>
          )}

          {progTab === 'oop' && (
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs text-slate-300">
              <div className="font-bold text-indigo-300 text-sm">Class Blueprint → Isolated Instances</div>
              <p><code className="text-cyan-300">router1 = NetworkDevice(&quot;R1&quot;, &quot;10.0.0.1&quot;)</code> and <code className="text-cyan-300">router2 = NetworkDevice(&quot;R2&quot;, &quot;10.0.0.2&quot;)</code> share methods defined on <code className="text-cyan-300">NetworkDevice</code> while maintaining separate IP state.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
