import React, { useState, useEffect, useRef } from 'react';
import type { Device, NetworkTopology, TerminalOutput } from '../../types/simulator';
import { executeTerminalCommand } from '../../simulator/terminal';
import { Terminal as TerminalIcon, X, Maximize2, Minimize2, Trash2 } from 'lucide-react';

interface TerminalModalProps {
  device: Device;
  topology: NetworkTopology;
  onUpdateTopology: (topology: NetworkTopology) => void;
  onClose: () => void;
}

export const TerminalModal: React.FC<TerminalModalProps> = ({
  device,
  topology,
  onUpdateTopology,
  onClose
}) => {
  const [history, setHistory] = useState<TerminalOutput[]>([
    {
      id: 'init-1',
      type: 'info',
      text: [
        'Elohim Academy Network Diagnostic Command Prompt [Version 1.0.0]',
        '(c) Elohim Academy Educational Technology. All rights reserved.',
        '',
        `Connected to host: ${device.name} [${device.interfaces[0]?.mac || '00:00:00:00:00:00'}]`,
        'Type "help" to view available networking diagnostic commands.',
        ''
      ].join('\n')
    }
  ]);

  const [inputCommand, setInputCommand] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [isMaximized, setIsMaximized] = useState(false);

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const trimmed = inputCommand.trim();
      if (!trimmed) return;

      const { outputs, updatedTopology, shouldClear } = executeTerminalCommand(
        trimmed,
        device,
        topology,
        history
      );

      if (shouldClear) {
        setHistory([]);
      } else {
        setHistory(outputs);
      }

      onUpdateTopology(updatedTopology);
      setCommandHistory(prev => [...prev, trimmed]);
      setHistoryIndex(-1);
      setInputCommand('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIdx = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInputCommand(commandHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= commandHistory.length) {
        setHistoryIndex(-1);
        setInputCommand('');
      } else {
        setHistoryIndex(nextIdx);
        setInputCommand(commandHistory[nextIdx]);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className={`bg-slate-950 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden transition-all duration-200 ${
          isMaximized ? 'w-full h-full max-w-none' : 'w-full max-w-3xl h-[600px]'
        }`}
      >
        {/* Terminal Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 select-none">
          <div className="flex items-center gap-2.5">
            <TerminalIcon className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-medium text-slate-200">
              Command Prompt - {device.name} (IP: {device.interfaces[0]?.ip || '0.0.0.0'})
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setHistory([])}
              title="Clear Terminal Output"
              className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsMaximized(!isMaximized)}
              title={isMaximized ? 'Restore' : 'Maximize'}
              className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
            >
              {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onClose}
              title="Close Terminal"
              className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Terminal Screen */}
        <div
          onClick={() => inputRef.current?.focus()}
          className="flex-1 p-4 overflow-y-auto font-mono text-xs text-slate-200 bg-slate-950 leading-relaxed cursor-text space-y-2 select-text"
        >
          {history.map(item => {
            let textColor = 'text-slate-300';
            if (item.type === 'input') textColor = 'text-cyan-400 font-semibold';
            if (item.type === 'error') textColor = 'text-rose-400';
            if (item.type === 'success') textColor = 'text-emerald-400';
            if (item.type === 'info') textColor = 'text-slate-400';

            return (
              <div key={item.id} className={`whitespace-pre-wrap ${textColor}`}>
                {item.text}
              </div>
            );
          })}

          {/* Active Command Line */}
          <div className="flex items-center gap-2 text-cyan-400 pt-1">
            <span className="font-semibold select-none">C:\Users\student&gt;</span>
            <input
              ref={inputRef}
              type="text"
              value={inputCommand}
              onChange={(e) => setInputCommand(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent border-none outline-none text-slate-100 font-mono text-xs focus:ring-0 p-0"
              autoFocus
              spellCheck={false}
              autoComplete="off"
            />
          </div>
          <div ref={terminalEndRef} />
        </div>

        {/* Quick Command Toolbar */}
        <div className="px-4 py-2 bg-slate-900 border-t border-slate-800 flex items-center gap-2 overflow-x-auto text-[11px]">
          <span className="text-slate-500 font-medium whitespace-nowrap">Quick Test:</span>
          {['ipconfig', 'ipconfig /all', 'ping 127.0.0.1', 'arp -a', 'help', 'clear'].map(cmd => (
            <button
              key={cmd}
              onClick={() => {
                setInputCommand(cmd);
                inputRef.current?.focus();
              }}
              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono transition whitespace-nowrap border border-slate-700/60"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
