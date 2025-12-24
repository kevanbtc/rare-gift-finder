'use client';

import { useState } from 'react';

export default function TreasuryPage() {
  const [balance, setBalance] = useState(0);
  const [isMinting, setIsMinting] = useState(false);

  const handleStripeMint = async () => {
    setIsMinting(true);
    // Simulate Stripe Checkout & Minting
    setTimeout(() => {
      setBalance(prev => prev + 1000);
      setIsMinting(false);
      alert('Payment Verified. 1000 Y3K Tokens Minted to Treasury.');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white font-mono">
      <header className="border-b border-gray-800 p-6">
        <h1 className="text-3xl font-bold text-green-500">Y3K TREASURY // LAYER 1</h1>
        <p className="text-gray-500">Verifiable Funding & Token Issuance</p>
      </header>

      <main className="max-w-4xl mx-auto p-8">
        
        {/* Token Balance Card */}
        <div className="bg-gray-900 border border-green-500/30 rounded-xl p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-20">
            <svg className="w-32 h-32 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path d="M13 7H7v6h6V7z" />
              <path fillRule="evenodd" d="M7 2a1 1 0 012 0v1h2V2a1 1 0 112 0v1h2a2 2 0 012 2v2h1a1 1 0 110 2h-1v2h1a1 1 0 110 2h-1v2a2 2 0 01-2 2h-2v1a1 1 0 11-2 0v-1H9v1a1 1 0 11-2 0v-1H5a2 2 0 01-2-2v-2H2a1 1 0 110-2h1V9H2a1 1 0 010-2h1V5a2 2 0 012-2h2V2zM5 5h10v10H5V5z" clipRule="evenodd" />
            </svg>
          </div>
          
          <h2 className="text-sm text-gray-400 mb-2">CURRENT BALANCE</h2>
          <div className="text-6xl font-bold text-white mb-4">
            {balance.toLocaleString()} <span className="text-green-500">Y3K</span>
          </div>
          <div className="flex items-center space-x-2 text-xs text-green-400">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span>PROOF_OF_RESERVES: VERIFIED</span>
          </div>
        </div>

        {/* Minting Interface */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Stripe Integration */}
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <h3 className="text-xl font-bold mb-4">Acquire System Tokens</h3>
            <p className="text-gray-400 text-sm mb-6">
              Purchase Y3K credits via Stripe to fund the treasury and access premium TEV data streams.
            </p>
            
            <div className="space-y-4">
              <button 
                onClick={handleStripeMint}
                disabled={isMinting}
                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded flex items-center justify-center transition-colors"
              >
                {isMinting ? 'MINTING...' : 'BUY 1,000 Y3K ($10.00)'}
              </button>
              <button className="w-full py-3 px-4 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded transition-colors">
                BUY 5,000 Y3K ($45.00)
              </button>
            </div>
            
            <div className="mt-4 text-center">
              <span className="text-xs text-gray-500">SECURED BY STRIPE • INSTANT MINT</span>
            </div>
          </div>

          {/* Proof Ledger */}
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <h3 className="text-xl font-bold mb-4">Recent Proof Events</h3>
            <div className="space-y-3 text-xs font-mono">
              <div className="p-2 bg-black/50 rounded border-l-2 border-green-500">
                <div className="text-green-400">MINT_EVENT</div>
                <div className="text-gray-500 truncate">Hash: 0x7f83b1...9a2</div>
              </div>
              <div className="p-2 bg-black/50 rounded border-l-2 border-blue-500">
                <div className="text-blue-400">DEAL_VERIFIED</div>
                <div className="text-gray-500 truncate">Hash: 0x3c21a9...b41</div>
              </div>
              <div className="p-2 bg-black/50 rounded border-l-2 border-purple-500">
                <div className="text-purple-400">TREASURY_AUDIT</div>
                <div className="text-gray-500 truncate">Hash: 0x1d90f2...c88</div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-700">
              <a href="#" className="text-green-400 text-sm hover:underline">View Full Ledger &rarr;</a>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
