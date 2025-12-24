
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Activity, Wifi, Shield, Zap, Database, Lock, Cpu, Globe, DollarSign } from 'lucide-react';

interface Log {
  id: string;
  timestamp: string;
  agent: 'KONNOR' | 'KACI' | 'YODA' | 'SYSTEM';
  action: string;
  details: any;
  type?: 'info' | 'success' | 'warning' | 'error'; // Derived from action/details
}

interface AgentStatus {
  name: string;
  status: 'HUNTING' | 'ANALYZING' | 'LOCKED' | 'IDLE';
  target: string;
  efficiency: number;
  color: string;
}

export default function TerminalPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [treasury, setTreasury] = useState(0);
  const [dealsFound, setDealsFound] = useState(0);
  const [networkLoad, setNetworkLoad] = useState(0);
  
  const [agents, setAgents] = useState<AgentStatus[]>([
    { name: 'KONNOR', status: 'HUNTING', target: 'Initializing...', efficiency: 94, color: 'text-cyan-400' },
    { name: 'KACI', status: 'HUNTING', target: 'Initializing...', efficiency: 88, color: 'text-pink-400' },
    { name: 'YODA', status: 'HUNTING', target: 'Initializing...', efficiency: 91, color: 'text-green-400' },
  ]);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch Stats
  const fetchStats = async () => {
    try {
      const res = await fetch('/api/terminal/stats');
      const data = await res.json();
      if (data.treasuryBalance !== undefined) setTreasury(data.treasuryBalance);
      if (data.dealsFound !== undefined) setDealsFound(data.dealsFound);
      if (data.networkLoad !== undefined) setNetworkLoad(data.networkLoad);
    } catch (e) {
      console.error("Stats fetch error", e);
    }
  };

  // Fetch Logs
  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/terminal/logs');
      const data = await res.json();
      
      // Transform API logs to UI logs
      const formattedLogs = data.map((log: any) => ({
        id: log.id,
        timestamp: new Date(log.timestamp).toLocaleTimeString(),
        agent: log.agent,
        action: log.action,
        details: log.details,
        // Simple heuristic for log type
        type: log.action.includes('FOUND') || log.action.includes('LOCKED') ? 'success' : 
              log.action.includes('ERROR') ? 'error' : 'info'
      })).reverse(); // Newest at bottom for terminal feel

      setLogs(formattedLogs);

      // Update Agent Status based on latest log for each agent
      setAgents(prevAgents => prevAgents.map(agent => {
        const lastLog = formattedLogs.slice().reverse().find((l: Log) => l.agent === agent.name);
        if (lastLog) {
          return {
            ...agent,
            target: lastLog.details?.title || lastLog.action,
            status: lastLog.action.includes('LOCKED') ? 'LOCKED' : 'HUNTING'
          };
        }
        return agent;
      }));

    } catch (e) {
      console.error("Logs fetch error", e);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchLogs();
    const interval = setInterval(() => {
      fetchStats();
      fetchLogs();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono p-4 overflow-hidden">
      {/* Header / HUD */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 border-b border-green-900 pb-4">
        <div className="border border-green-900 bg-green-900/10 p-4 rounded">
          <div className="flex items-center gap-2 text-xs text-green-400 mb-1">
            <Database size={14} /> TREASURY BALANCE
          </div>
          <div className="text-2xl font-bold text-white">${treasury.toFixed(2)}</div>
          <div className="text-xs text-green-600 mt-1">USDC / ETH / FIAT</div>
        </div>
        
        <div className="border border-green-900 bg-green-900/10 p-4 rounded">
          <div className="flex items-center gap-2 text-xs text-green-400 mb-1">
            <Activity size={14} /> NETWORK STATUS
          </div>
          <div className="text-2xl font-bold text-green-400">ONLINE</div>
          <div className="text-xs text-green-600 mt-1">Load: {networkLoad}%</div>
        </div>

        <div className="border border-green-900 bg-green-900/10 p-4 rounded">
          <div className="flex items-center gap-2 text-xs text-green-400 mb-1">
            <Shield size={14} /> PROXY MESH
          </div>
          <div className="text-2xl font-bold text-green-400">SECURE</div>
          <div className="text-xs text-green-600 mt-1">Rotating IPs: Active</div>
        </div>

        <div className="border border-green-900 bg-green-900/10 p-4 rounded">
          <div className="flex items-center gap-2 text-xs text-green-400 mb-1">
            <Zap size={14} /> TOTAL SIGNALS
          </div>
          <div className="text-2xl font-bold text-white">{dealsFound}</div>
          <div className="text-xs text-green-600 mt-1">All Time</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        
        {/* Main Terminal Feed */}
        <div className="lg:col-span-2 border border-green-900 bg-black rounded flex flex-col relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 bg-green-900/20 p-2 border-b border-green-900 flex justify-between items-center backdrop-blur-sm z-10">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Terminal size={16} /> LIVE HUNT FEED
            </div>
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500"></div>
            </div>
          </div>
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 pt-12 space-y-1 font-mono text-sm">
            {logs.map(log => (
              <div key={log.id} className="flex gap-3 hover:bg-green-900/10 p-0.5 rounded">
                <span className="text-gray-500">[{log.timestamp}]</span>
                <span className={`font-bold w-16 ${
                  log.agent === 'KONNOR' ? 'text-cyan-400' :
                  log.agent === 'KACI' ? 'text-pink-400' :
                  log.agent === 'YODA' ? 'text-green-400' : 'text-gray-400'
                }`}>{log.agent}</span>
                <span className={`${
                  log.type === 'success' ? 'text-yellow-400 font-bold' :
                  log.type === 'error' ? 'text-red-500' :
                  log.type === 'warning' ? 'text-orange-400' : 'text-green-300'
                }`}>
                  {log.type === 'success' ? '⚡ ' : '> '}
                  {log.action} {log.details ? JSON.stringify(log.details) : ''}
                </span>
              </div>
            ))}
            {logs.length === 0 && (
              <div className="text-gray-600 italic text-center mt-10">Waiting for agent uplink...</div>
            )}
          </div>
        </div>

        {/* Sidebar: Agents & Assets */}
        <div className="space-y-6">
          
          {/* Active Agents */}
          <div className="border border-green-900 bg-black rounded p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-green-400 mb-4 border-b border-green-900 pb-2">
              <Cpu size={16} /> ACTIVE AGENTS
            </div>
            <div className="space-y-4">
              {agents.map(agent => (
                <div key={agent.name} className="bg-green-900/5 p-3 rounded border border-green-900/30">
                  <div className="flex justify-between items-center mb-1">
                    <span className={`font-bold ${agent.color}`}>{agent.name}</span>
                    <span className="text-xs bg-green-900/30 px-2 py-0.5 rounded text-green-300">{agent.status}</span>
                  </div>
                  <div className="text-xs text-gray-500 mb-2 truncate">Target: {agent.target}</div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${agent.name === 'KONNOR' ? 'bg-cyan-500' : agent.name === 'KACI' ? 'bg-pink-500' : 'bg-green-500'}`} 
                      style={{ width: `${agent.efficiency}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                    <span>Efficiency</span>
                    <span>{agent.efficiency}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Token / Certificate Vault Preview */}
          <div className="border border-green-900 bg-black rounded p-4 flex-1">
            <div className="flex items-center gap-2 text-sm font-bold text-green-400 mb-4 border-b border-green-900 pb-2">
              <Lock size={16} /> SECURE VAULT
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 bg-green-900/10 rounded border border-green-900/30">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-yellow-500/20 rounded flex items-center justify-center text-yellow-500">
                    <Zap size={14} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Shell Fuel Cert</div>
                    <div className="text-[10px] text-gray-400">ID: #8821...9A</div>
                  </div>
                </div>
                <div className="text-xs text-green-400">ACTIVE</div>
              </div>

              <div className="flex items-center justify-between p-2 bg-green-900/10 rounded border border-green-900/30">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-500/20 rounded flex items-center justify-center text-blue-500">
                    <Globe size={14} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">BestBuy 20% Off</div>
                    <div className="text-[10px] text-gray-400">ID: #1102...B2</div>
                  </div>
                </div>
                <div className="text-xs text-green-400">ACTIVE</div>
              </div>
              
              <div className="mt-4 pt-2 border-t border-green-900/30 text-center">
                <a href="/vault" className="text-xs text-green-400 hover:text-white uppercase tracking-wider">
                  [ Access Full Vault ]
                </a>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
