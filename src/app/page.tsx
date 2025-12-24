import Link from 'next/link';
import { ArrowRight, Cpu, Globe, Zap } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-green-500/30 overflow-hidden relative">
      
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-900/20 via-black to-black pointer-events-none"></div>
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent opacity-50"></div>

      <main className="relative z-10 flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
        
        {/* Glitch Text Effect Container */}
        <div className="mb-8 relative">
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-2 text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500">
            Y3K PROTOCOL
          </h1>
          <div className="text-sm md:text-base font-mono text-green-500 tracking-[0.5em] uppercase animate-pulse">
            The Next Great Web 3
          </div>
        </div>

        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-12 font-light leading-relaxed">
          Autonomous Agent Swarms. High-Frequency Arbitrage. Decentralized Asset Discovery.
          <br />
          <span className="text-gray-600">We do what we say. We are the future.</span>
        </p>

        <div className="flex flex-col md:flex-row gap-6 items-center">
          <Link href="/web3" className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-green-600 font-mono rounded-lg hover:bg-green-500 hover:shadow-[0_0_30px_rgba(34,197,94,0.6)] focus:outline-none ring-offset-2 focus:ring-2 ring-green-400">
            <span className="mr-2">ENTER NEXUS</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            <div className="absolute inset-0 rounded-lg ring-1 ring-white/20 group-hover:ring-white/40"></div>
          </Link>
          
          <Link href="/treasury" className="text-gray-400 hover:text-white font-mono text-sm flex items-center gap-2 transition-colors">
            <Zap size={14} />
            VIEW TREASURY
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 max-w-5xl w-full text-left">
          <div className="p-6 border border-gray-800 bg-gray-900/30 rounded-xl backdrop-blur-sm hover:border-green-500/30 transition-colors">
            <Cpu className="text-green-500 mb-4" size={32} />
            <h3 className="text-xl font-bold mb-2">Autonomous Swarm</h3>
            <p className="text-gray-400 text-sm">Self-executing agents (Konnor, Kaci, Yoda) that hunt, verify, and secure assets 24/7 without human intervention.</p>
          </div>
          <div className="p-6 border border-gray-800 bg-gray-900/30 rounded-xl backdrop-blur-sm hover:border-blue-500/30 transition-colors">
            <Globe className="text-blue-500 mb-4" size={32} />
            <h3 className="text-xl font-bold mb-2">Global Arbitrage</h3>
            <p className="text-gray-400 text-sm">Real-time price analysis across 50+ marketplaces. We find the gap before the market corrects.</p>
          </div>
          <div className="p-6 border border-gray-800 bg-gray-900/30 rounded-xl backdrop-blur-sm hover:border-purple-500/30 transition-colors">
            <Zap className="text-purple-500 mb-4" size={32} />
            <h3 className="text-xl font-bold mb-2">Instant Liquidity</h3>
            <p className="text-gray-400 text-sm">Tokenized deals. Convert physical assets into digital certificates instantly. Trade, hold, or redeem.</p>
          </div>
        </div>

      </main>

      <footer className="absolute bottom-0 w-full border-t border-gray-900 py-6 text-center text-gray-600 font-mono text-xs">
        Y3K PROTOCOL © 2025 // SYSTEM_VERSION: 3.0.1-ALPHA
      </footer>
    </div>
  );
}
