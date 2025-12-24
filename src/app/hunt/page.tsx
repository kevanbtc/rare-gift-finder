'use client';

import { useState, useEffect } from 'react';
import { HuntRequest, HuntResult } from '../../inventory/types';
import { submitHunt } from './actions';

function AgentLogFeed() {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch('/api/agents/logs');
        const data = await res.json();
        setLogs(data.logs || []);
      } catch (e) {
        console.error('Log feed error', e);
      }
    };

    fetchLogs();
    const interval = setInterval(fetchLogs, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mt-8 border-t border-gray-800 pt-8">
      <h2 className="text-xl font-bold text-blue-500 mb-4">🤖 AGENT SWARM COMMS</h2>
      <div className="bg-black rounded border border-gray-800 p-4 h-80 overflow-y-auto font-mono text-sm">
        {logs.map((log) => (
          <div key={log.id} className="mb-3 border-b border-gray-900 pb-2 last:border-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-gray-600 text-xs">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
              <span className={`font-bold px-2 py-0.5 rounded text-xs ${
                log.agent === 'Konnor' ? 'bg-blue-900 text-blue-200' : 
                log.agent === 'Kaci' ? 'bg-pink-900 text-pink-200' : 'bg-green-900 text-green-200'
              }`}>{log.agent}</span>
              <span className="text-gray-400 text-xs uppercase tracking-wider">{log.action}</span>
            </div>
            <div className="pl-14 text-gray-300">
              {log.details && log.details.startsWith('"') 
                ? log.details.replace(/^"|"$/g, '') // Clean JSON strings
                : log.details}
            </div>
          </div>
        ))}
        {logs.length === 0 && <div className="text-gray-600 italic">Establishing secure uplink...</div>}
      </div>
    </div>
  );
}

function LiveFeed() {
  const [deals, setDeals] = useState<any[]>([]);

  useEffect(() => {
    const fetchLive = async () => {
      try {
        const res = await fetch('/api/deals?mode=live');
        const data = await res.json();
        setDeals(data.deals || []);
      } catch (e) {
        console.error('Live feed error', e);
      }
    };

    fetchLive();
    const interval = setInterval(fetchLive, 3000); // Poll every 3s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mt-12 border-t border-gray-800 pt-8">
      <h2 className="text-xl font-bold text-green-500 mb-4 flex items-center gap-2">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
        </span>
        LIVE SIGNAL FEED
      </h2>
      <div className="grid gap-4">
        {deals.map((deal) => (
          <div key={deal.id} className="bg-gray-800 p-4 rounded border border-gray-700 flex justify-between items-center">
            <div>
              <div className="text-orange-400 font-bold text-sm">{deal.confidenceScore.toFixed(0)} SIGNAL</div>
              <a href={deal.url} target="_blank" className="font-medium hover:underline">{deal.title}</a>
              <div className="text-xs text-gray-400">{deal.store} • {new Date(deal.foundAt).toLocaleTimeString()}</div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold">${deal.price}</div>
              <div className="text-xs text-green-400">IN STOCK</div>
            </div>
          </div>
        ))}
        {deals.length === 0 && <div className="text-gray-500 italic">Waiting for signals...</div>}
      </div>
    </div>
  );
}

export default function HuntPage() {
  const [step, setStep] = useState<'request' | 'hunting' | 'results'>('request');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('gift');
  const [zip, setZip] = useState('');
  const [deadline, setDeadline] = useState<'now' | 'today' | 'week'>('now');
  const [results, setResults] = useState<HuntResult[]>([]);

  const handleHunt = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep('hunting');

    const request: HuntRequest = {
      id: crypto.randomUUID(),
      query,
      category,
      location: { zip, radiusMiles: 25 },
      deadline,
      createdAt: new Date().toISOString()
    };

    try {
      const huntResults = await submitHunt(request);
      setResults(huntResults);
      setStep('results');
    } catch (error) {
      console.error('Hunt failed:', error);
      // Handle error state
      setStep('request');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <header className="bg-black border-b border-gray-800 py-8 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-3xl font-bold text-orange-500 mb-2">FIND IT FOR ME</h1>
          <p className="text-gray-400 text-sm">
            Zero Ads. Signal Only. We hunt, verify, and map.
          </p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto py-8 px-4">
        
        {step === 'request' && (
          <form onSubmit={handleHunt} className="bg-gray-800 p-8 rounded-xl border border-gray-700 shadow-2xl">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">What are you looking for?</label>
                <input 
                  type="text" 
                  required
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. PS5 Pro, Hatchimals, 4090..."
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Category</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white"
                  >
                    <option value="gift">Gift</option>
                    <option value="tech">Tech</option>
                    <option value="gaming">Gaming</option>
                    <option value="kids">Kids</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Zip Code</label>
                  <input 
                    type="text" 
                    required
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    placeholder="30301"
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Deadline (Urgency)</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['now', 'today', 'week'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDeadline(d)}
                      className={`py-2 px-4 rounded-lg text-sm font-bold uppercase ${
                        deadline === d 
                          ? 'bg-orange-600 text-white border border-orange-500' 
                          : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-700">
                <button 
                  type="submit"
                  className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 rounded-lg text-lg transition-all shadow-[0_0_20px_rgba(234,88,12,0.3)]"
                >
                  INITIATE HUNT
                </button>
                <p className="text-center text-xs text-gray-500 mt-4">
                  1 Free Hunt Remaining • No Ads • TEV Verified
                </p>
              </div>
            </div>
          </form>
        )}

        {step === 'hunting' && (
          <div className="text-center py-20">
            <div className="inline-block relative w-20 h-20 mb-8">
              <div className="absolute inset-0 border-4 border-gray-700 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-orange-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">DEPLOYING CLAWS...</h2>
            <p className="text-gray-400 font-mono text-sm">
              Scanning Retailers • Checking Stock • Verifying Trust
            </p>
            <div className="mt-8 max-w-xs mx-auto bg-gray-800 rounded-full h-1.5 overflow-hidden">
              <div className="bg-orange-500 h-full animate-pulse w-2/3"></div>
            </div>
          </div>
        )}

        {step === 'results' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">TACTICAL MAP VIEW</h2>
              <button onClick={() => setStep('request')} className="text-sm text-gray-400 hover:text-white">
                New Hunt
              </button>
            </div>

            {/* Simulated Map Grid */}
            <div className="grid gap-4">
              {results.map((result) => (
                <div key={result.id} className="bg-gray-800 rounded-lg border border-gray-700 p-4 flex items-center hover:border-orange-500 transition-colors">
                  
                  {/* Pin Indicator */}
                  <div className="flex-shrink-0 mr-4 flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full mb-1 ${
                      result.verificationStatus === 'verified-in-store' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-yellow-500'
                    }`}></div>
                    <span className="text-xs font-mono text-gray-500">{result.distanceMiles}mi</span>
                  </div>

                  <div className="flex-grow">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-white text-lg">{result.title}</h3>
                        <p className="text-sm text-gray-400">{result.store} • {result.location}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-white">${result.price}</div>
                        <div className="text-xs text-green-400 font-mono">TEV: {result.tevScore}</div>
                      </div>
                    </div>
                    
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex space-x-2">
                        <span className="px-2 py-1 bg-gray-700 rounded text-xs text-gray-300">
                          {result.verificationStatus === 'verified-in-store' ? '✅ Verified' : '⚠️ Likely'}
                        </span>
                        {result.deadline === 'now' && (
                          <span className="px-2 py-1 bg-red-900/30 text-red-400 border border-red-500/30 rounded text-xs">
                            URGENT
                          </span>
                        )}
                      </div>
                      <button className="px-4 py-2 bg-white text-black text-sm font-bold rounded hover:bg-gray-200">
                        NAVIGATE
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-400">
                <span className="text-orange-500 font-bold">NO ADS.</span> Results ranked purely by TEV (Trust, Availability, Value).
              </p>
            </div>
          </div>
        )}

        <AgentLogFeed />
        <LiveFeed />
      </main>
    </div>
  );
}
