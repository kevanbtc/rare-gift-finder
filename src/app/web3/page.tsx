'use client';

import { useState, useEffect } from 'react';
import { 
  Network, 
  Cpu, 
  Database, 
  Globe, 
  Shield, 
  Zap, 
  Terminal, 
  Wallet, 
  Landmark, 
  Search,
  ArrowRight,
  Activity
} from 'lucide-react';
import Link from 'next/link';

export default function Web3NexusPage() {
  const [cid, setCid] = useState('');
  const [resolving, setResolving] = useState(false);
  const [resolvedContent, setResolvedContent] = useState<string | null>(null);
  const [systemStatus, setSystemStatus] = useState('INITIALIZING');
  const [bootSequence, setBootSequence] = useState<string[]>([]);

  // Boot Sequence Effect
  useEffect(() => {
    const sequence = [
      'ESTABLISHING SECURE CONNECTION...',
      'VERIFYING BLOCKCHAIN INTEGRITY...',
      'SYNCING AGENT SWARM NODES...',
      'LOADING TREASURY ASSETS...',
      'SYSTEM ONLINE.'
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < sequence.length) {
        setBootSequence(prev => [...prev, sequence[i]]);
        i++;
      } else {
        setSystemStatus('ONLINE');
        clearInterval(interval);
      }
    }, 800);

    return () => clearInterval(interval);
  }, []);

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    setResolving(true);
    setResolvedContent(null);
    
    try {
      const response = await fetch(`/api/gateway?cid=${encodeURIComponent(cid)}`);
      const data = await response.json();
      setResolvedContent(JSON.stringify(data, null, 2));
    } catch (error) {
      setResolvedContent(JSON.stringify({ error: 'Failed to resolve CID' }, null, 2));
    } finally {
      setResolving(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-gray-100 font-mono selection:bg-green-500/30">
      
      {/* Background Grid Effect */}
      <div className="fixed inset-0 bg-[linear-gradient(rgba(0,255,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,0,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

      {/* Header */}
      <header className="border-b border-green-900/50 bg-black/80 backdrop-blur-md p-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="h-10 w-10 bg-green-500/10 border border-green-500 rounded flex items-center justify-center animate-pulse">
              <Network className="text-green-500" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-widest text-white">Y3K <span className="text-green-500">NEXUS</span></h1>
              <div className="flex items-center gap-2 text-[10px] text-green-600 uppercase tracking-wider">
                <span className={`w-2 h-2 rounded-full ${systemStatus === 'ONLINE' ? 'bg-green-500' : 'bg-yellow-500 animate-ping'}`}></span>
                {systemStatus}
              </div>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-6 text-sm">
            <div className="flex flex-col items-end">
              <span className="text-gray-500 text-[10px]">CURRENT BLOCK</span>
              <span className="font-bold text-green-400">#18,249,102</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-gray-500 text-[10px]">GAS PRICE</span>
              <span className="font-bold text-green-400">12 Gwei</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 relative z-10">
        
        {/* Boot Sequence Overlay (Fade out when online) */}
        {systemStatus !== 'ONLINE' && (
          <div className="mb-8 p-4 border border-green-900 bg-black/90 rounded font-mono text-xs text-green-500 h-32 overflow-hidden">
            {bootSequence.map((msg, idx) => (
              <div key={idx} className="mb-1">&gt; {msg}</div>
            ))}
            <div className="animate-pulse">_</div>
          </div>
        )}

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          
          {/* Card 1: Terminal */}
          <Link href="/terminal" className="group relative block">
            <div className="absolute inset-0 bg-green-500/5 transform group-hover:scale-105 transition-transform duration-300 rounded-xl"></div>
            <div className="relative border border-green-900 bg-black p-6 rounded-xl hover:border-green-500 transition-colors h-full flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <Terminal className="text-green-500" size={32} />
                  <ArrowRight className="text-gray-700 group-hover:text-green-500 transition-colors" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">TERMINAL</h2>
                <p className="text-sm text-gray-400">Live Agent Swarm Operations. Monitor real-time deal hunting and arbitrage execution.</p>
              </div>
              <div className="mt-4 pt-4 border-t border-green-900/30 flex items-center gap-2 text-xs text-green-400">
                <Activity size={12} /> 3 AGENTS ACTIVE
              </div>
            </div>
          </Link>

          {/* Card 2: Vault */}
          <Link href="/vault" className="group relative block">
            <div className="absolute inset-0 bg-blue-500/5 transform group-hover:scale-105 transition-transform duration-300 rounded-xl"></div>
            <div className="relative border border-blue-900 bg-black p-6 rounded-xl hover:border-blue-500 transition-colors h-full flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <Shield className="text-blue-500" size={32} />
                  <ArrowRight className="text-gray-700 group-hover:text-blue-500 transition-colors" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">VAULT</h2>
                <p className="text-sm text-gray-400">Secure Asset Storage. Manage your certificates, coupons, and digital entitlements.</p>
              </div>
              <div className="mt-4 pt-4 border-t border-blue-900/30 flex items-center gap-2 text-xs text-blue-400">
                <Database size={12} /> ASSETS SECURED
              </div>
            </div>
          </Link>

          {/* Card 3: Bank */}
          <Link href="/bank" className="group relative block">
            <div className="absolute inset-0 bg-purple-500/5 transform group-hover:scale-105 transition-transform duration-300 rounded-xl"></div>
            <div className="relative border border-purple-900 bg-black p-6 rounded-xl hover:border-purple-500 transition-colors h-full flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <Wallet className="text-purple-500" size={32} />
                  <ArrowRight className="text-gray-700 group-hover:text-purple-500 transition-colors" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">BANK</h2>
                <p className="text-sm text-gray-400">Agent Wallets. Manage liquidity, convert currencies, and track agent spending.</p>
              </div>
              <div className="mt-4 pt-4 border-t border-purple-900/30 flex items-center gap-2 text-xs text-purple-400">
                <Cpu size={12} /> LIQUIDITY POOLS
              </div>
            </div>
          </Link>

          {/* Card 4: Treasury */}
          <Link href="/treasury" className="group relative block">
            <div className="absolute inset-0 bg-yellow-500/5 transform group-hover:scale-105 transition-transform duration-300 rounded-xl"></div>
            <div className="relative border border-yellow-900 bg-black p-6 rounded-xl hover:border-yellow-500 transition-colors h-full flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <Landmark className="text-yellow-500" size={32} />
                  <ArrowRight className="text-gray-700 group-hover:text-yellow-500 transition-colors" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">TREASURY</h2>
                <p className="text-sm text-gray-400">Central Reserve. Mint new tokens and manage protocol funding.</p>
              </div>
              <div className="mt-4 pt-4 border-t border-yellow-900/30 flex items-center gap-2 text-xs text-yellow-400">
                <Zap size={12} /> LAYER 1 ISSUANCE
              </div>
            </div>
          </Link>

        </div>

        {/* IPFS Gateway Section (Legacy Functionality Preserved) */}
        <div className="border border-gray-800 bg-gray-900/30 rounded-xl p-8 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-6">
            <Globe className="text-orange-500" size={24} />
            <h2 className="text-xl font-bold">IPFS DATA UPLINK</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <form onSubmit={handleResolve} className="flex gap-4 mb-6">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="text-gray-500" size={16} />
                  </div>
                  <input
                    type="text"
                    value={cid}
                    onChange={(e) => setCid(e.target.value)}
                    placeholder="Enter IPFS CID or ENS Domain..."
                    className="w-full bg-black border border-gray-700 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-orange-500 transition-colors font-mono text-sm"
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={resolving}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-bold transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {resolving ? <Activity className="animate-spin" size={16} /> : <Zap size={16} />}
                  RESOLVE
                </button>
              </form>

              {resolvedContent && (
                <div className="bg-black border border-gray-800 rounded-lg p-4 overflow-x-auto">
                  <pre className="text-xs text-green-400 font-mono">{resolvedContent}</pre>
                </div>
              )}
            </div>

            <div className="border-l border-gray-800 pl-8 hidden lg:block">
              <h3 className="text-sm font-bold text-gray-400 mb-4">GATEWAY STATUS</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Cloudflare IPFS</span>
                  <span className="text-xs bg-green-900/50 text-green-400 px-2 py-1 rounded">OPERATIONAL</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Ethereum Mainnet</span>
                  <span className="text-xs bg-green-900/50 text-green-400 px-2 py-1 rounded">SYNCED</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Arweave Bridge</span>
                  <span className="text-xs bg-yellow-900/50 text-yellow-400 px-2 py-1 rounded">LATENCY HIGH</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
