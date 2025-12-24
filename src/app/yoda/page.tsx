import { getVerifiedDeals } from '../../inventory/manager';
import { Deal } from '../../inventory/types';
import { Brain, Network, Database, Cpu } from 'lucide-react';

export const revalidate = 60;

export default async function YodaPage() {
  const deals = await getVerifiedDeals('yoda');

  return (
    <div className="min-h-screen bg-black text-gray-100 font-mono selection:bg-blue-900 selection:text-blue-100">
      
      {/* Header */}
      <header className="border-b border-blue-900/30 bg-black/50 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse shadow-[0_0_10px_#3b82f6]"></div>
            <h1 className="text-xl font-bold tracking-widest text-white">
              AGENT <span className="text-blue-500">YODA</span>
            </h1>
          </div>
          <div className="flex items-center gap-6 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <Cpu size={14} />
              <span>PROCESSING: OPTIMAL</span>
            </div>
            <div className="flex items-center gap-2">
              <Database size={14} />
              <span>DATASETS: {deals.length}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        
        {/* Identity Block */}
        <div className="mb-12 p-6 border border-blue-900/30 bg-blue-900/5 rounded-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
          <h2 className="text-blue-400 text-sm font-bold mb-2 flex items-center gap-2">
            <Brain size={16} />
            INTELLIGENCE ANALYSIS
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed max-w-3xl">
            Synthesizing market data for optimal value extraction. 
            Identifying patterns in pricing algorithms.
            <span className="block mt-2 text-blue-500">&gt;&gt; CALCULATION COMPLETE</span>
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {deals.map((deal) => (
            <div key={deal.id} className="group relative bg-gray-900/20 border border-gray-800 hover:border-blue-500/50 transition-all duration-300 rounded-lg overflow-hidden">
              
              {/* Image Area */}
              <div className="aspect-video bg-gray-900 relative overflow-hidden border-b border-gray-800">
                {deal.imageUrl ? (
                  <img 
                    src={deal.imageUrl} 
                    alt={deal.title}
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-90 transition-all duration-500 grayscale group-hover:grayscale-0"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-700">
                    <Network size={48} />
                  </div>
                )}
                
                {/* Tech Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] pointer-events-none opacity-20"></div>
              </div>

              {/* Data */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-sm font-bold text-gray-300 line-clamp-2 group-hover:text-blue-400 transition-colors h-10">
                    {deal.title}
                  </h3>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
                  <div className="bg-gray-900/50 p-2 rounded border border-gray-800">
                    <span className="block text-gray-600 mb-1">DETECTED PRICE</span>
                    <span className="text-white font-bold text-base">${deal.price}</span>
                  </div>
                  <div className="bg-gray-900/50 p-2 rounded border border-gray-800">
                    <span className="block text-gray-600 mb-1">EST. VALUE</span>
                    <span className="text-gray-400 line-through">${deal.originalPrice}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-blue-500 font-bold">
                    CONFIDENCE: {deal.confidenceScore}%
                  </span>
                  <a 
                    href={deal.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs border border-blue-900 text-blue-400 hover:bg-blue-900/30 px-3 py-1 rounded transition-colors"
                  >
                    ACCESS NODE
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {deals.length === 0 && (
          <div className="text-center py-24">
            <Network className="mx-auto h-12 w-12 text-gray-800 mb-4 animate-pulse" />
            <h3 className="text-lg font-medium text-gray-500">AWAITING DATA STREAM...</h3>
          </div>
        )}
      </main>
    </div>
  );
}
