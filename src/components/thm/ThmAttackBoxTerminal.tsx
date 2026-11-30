import React, { useState, useEffect, useRef } from 'react';
import type { ThmRoom } from '../../types/thm';
import { thmEngine, type ThmExecutionResult } from '../../services/thmEngine';
import { Trash2 } from 'lucide-react';

interface TerminalLine {
  id: string;
  type: 'standard' | 'input' | 'output' | 'error' | 'success' | 'warning' | 'info';
  text: string;
}

interface ThmAttackBoxTerminalProps {
  room: ThmRoom;
  attackBoxIp?: string;
}

export const ThmAttackBoxTerminal: React.FC<ThmAttackBoxTerminalProps> = ({
  room,
  attackBoxIp = '10.10.14.33'
}) => {
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 'init-1',
      type: 'info',
      text: [
        '┌──(root㉿attackbox)-[~]',
        '└─# AttackBox Kali Linux 2026 Ready.',
        `Target IP assigned: ${room.target.ip} (${room.target.hostname})`,
        'Type "help" to view available tools, or run "nmap ' + room.target.ip + '" to scan target services.',
        ''
      ].join('\n')
    }
  ]);

  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [isBusy, setIsBusy] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const runCommand = async (cmdToRun: string) => {
    const trimmed = cmdToRun.trim();
    if (!trimmed) return;

    // Echo input line
    const inputLine: TerminalLine = {
      id: `in-${Date.now()}`,
      type: 'input',
      text: `root@attackbox:~# ${trimmed}`
    };

    setLines(prev => [...prev, inputLine]);
    setInputVal('');
    setHistory(prev => [...prev, trimmed]);
    setHistoryIdx(-1);

    if (trimmed.toLowerCase() === 'clear') {
      setLines([]);
      return;
    }

    setIsBusy(true);

    // Simulated short network scan latency for realistic feel
    const delay = trimmed.startsWith('nmap') ? 800 : (trimmed.startsWith('gobuster') ? 1000 : 250);

    setTimeout(() => {
      const res: ThmExecutionResult = thmEngine.executeCommand(trimmed, room, attackBoxIp);
      const outLine: TerminalLine = {
        id: `out-${Date.now()}`,
        type: res.type,
        text: res.output
      };
      setLines(prev => [...prev, outLine]);
      setIsBusy(false);
    }, delay);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(inputVal);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInputVal(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === -1) return;
      const nextIdx = historyIdx + 1;
      if (nextIdx >= history.length) {
        setHistoryIdx(-1);
        setInputVal('');
      } else {
        setHistoryIdx(nextIdx);
        setInputVal(history[nextIdx]);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 font-mono text-xs overflow-hidden">
      {/* Quick Command Launcher Bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400 font-bold uppercase">Quick Tools:</span>
          <button
            onClick={() => runCommand(`nmap -sV ${room.target.ip}`)}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-[11px] transition"
          >
            nmap -sV
          </button>
          <button
            onClick={() => runCommand(`curl http://${room.target.ip}/robots.txt`)}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-[11px] transition"
          >
            curl /robots.txt
          </button>
          <button
            onClick={() => runCommand(`gobuster dir -u http://${room.target.ip}/ -w common.txt`)}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-[11px] transition"
          >
            gobuster dir
          </button>
          <button
            onClick={() => runCommand(`ping -c 4 ${room.target.ip}`)}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-[11px] transition"
          >
            ping -c 4
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLines([])}
            className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white px-2 py-0.5 rounded hover:bg-slate-800 transition"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Terminal Output Area */}
      <div 
        onClick={() => inputRef.current?.focus()}
        className="flex-1 p-4 overflow-y-auto space-y-2 cursor-text selection:bg-red-500/30 selection:text-white"
      >
        {lines.map((l) => {
          let colorClass = 'text-slate-300';
          if (l.type === 'input') colorClass = 'text-emerald-400 font-bold';
          if (l.type === 'success') colorClass = 'text-emerald-300';
          if (l.type === 'error') colorClass = 'text-rose-400';
          if (l.type === 'warning') colorClass = 'text-amber-300';
          if (l.type === 'info') colorClass = 'text-cyan-300';

          return (
            <div key={l.id} className={`whitespace-pre-wrap leading-relaxed ${colorClass}`}>
              {l.text}
            </div>
          );
        })}

        {isBusy && (
          <div className="flex items-center gap-2 text-amber-400 animate-pulse">
            <div className="w-2 h-2 rounded-full bg-amber-400" />
            <span>Executing command on AttackBox...</span>
          </div>
        )}

        {/* Input Prompt Row */}
        <div className="flex items-center gap-2 pt-1">
          <span className="text-red-400 font-bold shrink-0">root@attackbox</span>
          <span className="text-slate-500 shrink-0">:</span>
          <span className="text-blue-400 font-bold shrink-0">~#</span>
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isBusy}
            autoFocus
            className="flex-1 bg-transparent text-slate-100 outline-none border-none p-0 focus:ring-0 font-mono text-xs"
          />
        </div>

        <div ref={bottomRef} />
      </div>
    </div>
  );
};
