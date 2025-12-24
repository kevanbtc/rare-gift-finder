
'use client';

import React, { useEffect, useState } from 'react';
import { Wallet, Key, ShieldCheck, Clock, QrCode } from 'lucide-react';

interface Certificate {
  id: string;
  type: string;
  status: string;
  expiresAt: string;
  deal: {
    title: string;
    store: string;
    price: number;
    discountAmount: number | null;
  };
}

export default function VaultPage() {
  const [assets, setAssets] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const res = await fetch('/api/vault/certificates');
        const data = await res.json();
        if (Array.isArray(data)) {
          setAssets(data);
        }
      } catch (e) {
        console.error("Failed to fetch certificates", e);
      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, []);

  const getProviderColor = (store: string) => {
    if (store.toLowerCase().includes('best')) return 'bg-blue-500';
    if (store.toLowerCase().includes('target')) return 'bg-red-500';
    if (store.toLowerCase().includes('shell')) return 'bg-yellow-500';
    return 'bg-purple-500';
  };

  return (
    <div className="min-h-screen bg-black text-white p-8 font-mono">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex justify-between items-end mb-12 border-b border-gray-800 pb-6">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
              <Wallet className="text-green-500" size={40} /> 
              ASSET VAULT
            </h1>
            <p className="text-gray-400">Secure Storage for Digital Entitlements & Certificates</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">TOTAL VALUE</div>
            <div className="text-2xl font-bold text-green-400">
              ${assets.reduce((acc, curr) => acc + (curr.deal.discountAmount || 0), 0).toFixed(2)}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center text-gray-500 py-20">Loading Vault Assets...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assets.map(asset => (
              <div key={asset.id} className={`relative group border border-gray-800 bg-gray-900/50 rounded-xl overflow-hidden hover:border-green-500/50 transition-all duration-300 ${asset.status === 'EXPIRED' ? 'opacity-50 grayscale' : ''}`}>
                
                {/* Card Header */}
                <div className="p-6 relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`w-12 h-12 ${getProviderColor(asset.deal.store)} rounded-lg flex items-center justify-center text-black font-bold shadow-lg`}>
                      {asset.deal.store[0]}
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                      asset.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {asset.status}
                    </div>
                  </div>

                  <h3 className="text-xl font-bold mb-1">{asset.deal.store}</h3>
                  <div className="text-lg font-bold text-white mb-4 truncate">{asset.deal.title}</div>

                  <div className="space-y-2 text-sm text-gray-400">
                    <div className="flex justify-between">
                      <span className="flex items-center gap-2"><Key size={14} /> Token ID</span>
                      <span className="font-mono text-white">#{asset.id.split('-')[0]}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-2"><Clock size={14} /> Expires</span>
                      <span className="text-white">{new Date(asset.expiresAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-2"><ShieldCheck size={14} /> Value</span>
                      <span className="text-green-400">${asset.deal.discountAmount?.toFixed(2) || '0.00'}</span>
                    </div>
                  </div>
                </div>

                {/* Action Area */}
                <div className="bg-black/50 p-4 border-t border-gray-800 flex justify-between items-center">
                  <button className="flex items-center gap-2 text-sm font-bold text-white hover:text-green-400 transition-colors">
                    <QrCode size={16} /> REVEAL CODE
                  </button>
                  <div className="text-[10px] text-gray-600 font-mono">
                    ERC-721 COMPLIANT
                  </div>
                </div>

                {/* Background Glow */}
                <div className={`absolute top-0 right-0 w-32 h-32 ${getProviderColor(asset.deal.store)} blur-[80px] opacity-20 pointer-events-none`}></div>
              </div>
            ))}

            {/* Add New / Placeholder */}
            <div className="border-2 border-dashed border-gray-800 rounded-xl flex flex-col items-center justify-center p-6 text-gray-600 hover:border-gray-700 hover:text-gray-500 transition-colors cursor-pointer min-h-[300px]">
              <div className="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center mb-4">
                <span className="text-2xl">+</span>
              </div>
              <span className="font-bold">Connect Wallet</span>
              <span className="text-sm">to import external assets</span>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
