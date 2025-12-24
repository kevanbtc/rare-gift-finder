'use client';

import { useState, useEffect } from 'react';

interface Transaction {
  id: string;
  type: string;
  amount: number;
  currency: string;
  description: string;
  timestamp: string;
}

interface Wallet {
  id: string;
  owner: string;
  domain: string;
  address: string;
  balanceNative: number;
  balanceStable: number;
  balanceFiat: number;
  transactions: Transaction[];
}

export default function BankPage() {
  const [selectedDomain, setSelectedDomain] = useState('.konnor');
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(false);
  const [convertAmount, setConvertAmount] = useState('');

  const fetchWallet = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/bank?domain=${selectedDomain}`);
      const data = await res.json();
      setWallet(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, [selectedDomain]);

  const handleConvert = async () => {
    if (!wallet || !convertAmount) return;
    
    try {
      const res = await fetch('/api/bank', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'convert',
          walletId: wallet.id,
          amount: parseFloat(convertAmount)
        })
      });
      
      if (res.ok) {
        setConvertAmount('');
        fetchWallet();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const triggerAllowance = async () => {
    await fetch('/api/bank', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'allowance' })
    });
    fetchWallet();
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8 font-mono">
      <header className="mb-8 flex justify-between items-center border-b border-slate-700 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-emerald-400">TEV Treasury & Bank</h1>
          <p className="text-slate-400 text-sm">Layer 1 Rust Minting & Fractionalization System</p>
        </div>
        <div className="flex gap-2">
          {['.konnor', '.kaci', '.yoda'].map(d => (
            <button
              key={d}
              onClick={() => setSelectedDomain(d)}
              className={`px-4 py-2 rounded ${
                selectedDomain === d 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </header>

      {loading && <div className="text-center py-12">Connecting to Layer 1 Node...</div>}

      {wallet && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Wallet Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold">{wallet.owner}'s Vault</h2>
                  <p className="text-slate-400 text-xs mt-1">{wallet.address}</p>
                </div>
                <div className="bg-emerald-900/30 text-emerald-400 px-3 py-1 rounded-full text-xs border border-emerald-500/30">
                  Verified Identity
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                  <p className="text-slate-400 text-xs uppercase mb-1">TEV Native</p>
                  <p className="text-2xl font-bold text-emerald-400">{wallet.balanceNative.toFixed(2)}</p>
                  <p className="text-xs text-slate-500">Fractionalized Assets</p>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                  <p className="text-slate-400 text-xs uppercase mb-1">Stablecoin (USDC)</p>
                  <p className="text-2xl font-bold text-blue-400">${wallet.balanceStable.toFixed(2)}</p>
                  <p className="text-xs text-slate-500">Liquid Funds</p>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                  <p className="text-slate-400 text-xs uppercase mb-1">Fiat (USD)</p>
                  <p className="text-2xl font-bold text-green-400">${wallet.balanceFiat.toFixed(2)}</p>
                  <p className="text-xs text-slate-500">Bank Account</p>
                </div>
              </div>

              <div className="bg-slate-900/30 p-4 rounded-lg border border-slate-700">
                <h3 className="text-sm font-bold mb-4 text-slate-300">Quick Actions</h3>
                <div className="flex gap-4 items-end">
                  <div className="flex-1">
                    <label className="block text-xs text-slate-500 mb-1">Convert TEV to Stable</label>
                    <input 
                      type="number" 
                      value={convertAmount}
                      onChange={(e) => setConvertAmount(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-sm focus:border-emerald-500 outline-none"
                      placeholder="Amount"
                    />
                  </div>
                  <button 
                    onClick={handleConvert}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded text-sm font-medium transition-colors"
                  >
                    Convert
                  </button>
                </div>
              </div>
            </div>

            {/* Transaction History */}
            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
              <h3 className="text-lg font-bold mb-4">Ledger History</h3>
              <div className="space-y-3">
                {wallet.transactions?.map(tx => (
                  <div key={tx.id} className="flex justify-between items-center p-3 bg-slate-900/50 rounded border border-slate-700/50">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        tx.type === 'ALLOWANCE' ? 'bg-green-500' : 
                        tx.type === 'CONVERSION' ? 'bg-blue-500' : 'bg-purple-500'
                      }`} />
                      <div>
                        <p className="text-sm font-medium">{tx.description}</p>
                        <p className="text-xs text-slate-500">{new Date(tx.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className={`font-mono text-sm ${tx.amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount} {tx.currency}
                    </div>
                  </div>
                ))}
                {(!wallet.transactions || wallet.transactions.length === 0) && (
                  <p className="text-slate-500 text-sm text-center py-4">No transactions yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar / System Status */}
          <div className="space-y-6">
            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
              <h3 className="text-sm font-bold mb-4 text-slate-300 uppercase tracking-wider">System Control</h3>
              <button 
                onClick={triggerAllowance}
                className="w-full bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/50 rounded-lg p-4 text-left transition-all group"
              >
                <span className="block text-xs text-emerald-500/70 mb-1">Admin Action</span>
                <span className="font-bold group-hover:text-emerald-300">Trigger Weekly Allowance</span>
              </button>
              
              <div className="mt-4 p-4 bg-slate-900 rounded border border-slate-700">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-500">Network Status</span>
                  <span className="text-green-400">● Active</span>
                </div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-500">Block Height</span>
                  <span className="font-mono">#8,921,042</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Gas Price</span>
                  <span className="font-mono">12 gwei</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-900/50 to-slate-900 rounded-xl p-6 border border-purple-500/30">
              <h3 className="text-purple-400 font-bold mb-2">Rust Minting Engine</h3>
              <p className="text-xs text-slate-400 mb-4">
                All assets are verified and minted on-chain using the Rust Layer 1 protocol.
              </p>
              <div className="font-mono text-[10px] text-slate-500 bg-black/50 p-2 rounded overflow-hidden">
                {`fn mint_asset(metadata: &Metadata) -> Result<Hash> {
  let hash = calculate_hash(metadata);
  ledger.record(hash);
  Ok(hash)
}`}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
