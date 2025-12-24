import { getVerifiedDeals } from '../../inventory/manager';
import { Deal } from '../../inventory/types';
import { Diamond, Sparkles, Zap, Activity } from 'lucide-react';

export const revalidate = 60;

export default async function KaciPage() {
  const deals = await getVerifiedDeals('kaci');

  return (
    <div className="min-h-screen bg-black text-gray-100 font-sans selection:bg-purple-900 selection:text-purple-100">
      
      {/* Header */}
      <header className="border-b border-purple-900/30 bg-black/50 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse shadow-[0_0_10px_#a855f7]"></div>
            <h1 className="text-xl font-bold tracking-widest text-white font-mono">
              AGENT <span className="text-purple-500">KACI</span>
            </h1>
          </div>
          <div className="flex items-center gap-6 text-xs text-gray-500 font-mono">
            <div className="flex items-center gap-2">
              <Activity size={14} />
              <span>TREND: RISING</span>
            </div>
            <div className="flex items-center gap-2">
              <Diamond size={14} />
              <span>GEMS: {deals.length}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        
        {/* Identity Block */}
        <div className="mb-12 p-6 border border-purple-900/30 bg-purple-900/5 rounded-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
          <h2 className="text-purple-400 text-sm font-bold mb-2 flex items-center gap-2 font-mono">
            <Sparkles size={16} />
            LUXURY ACQUISITION PROTOCOL
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed max-w-3xl font-light">
            Scanning global networks for high-value aesthetic assets. 
            Filtering for rarity and brand prestige.
            <span className="block mt-2 text-purple-500 font-mono text-xs">&gt;&gt; STATUS: CURATING</span>
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {deals.map((deal) => (
            <div key={deal.id} className="group relative bg-gray-900/20 border border-gray-800 hover:border-purple-500/50 transition-all duration-500 rounded-xl overflow-hidden">
              
              {/* Image Area */}
              <div className="aspect-[4/5] bg-gray-900 relative overflow-hidden">
                {deal.imageUrl ? (
                  <img 
                    src={deal.imageUrl} 
                    alt={deal.title}
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-700">
                    <Diamond size={48} />
                  </div>
                )}
                
                <div className="absolute top-2 right-2">
                  <span className="text-[10px] font-bold text-black bg-white/90 backdrop-blur px-2 py-1 rounded-full">
                    {Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100)}% OFF
                  </span>
                </div>
              </div>

              {/* Details */}
              <div className="p-5">
                <h3 className="text-sm font-medium text-white mb-1 line-clamp-1 group-hover:text-purple-400 transition-colors">
                  {deal.title}
                </h3>
                <p className="text-xs text-gray-500 mb-4 uppercase tracking-wide">{deal.store}</p>
                
                <div className="flex justify-between items-end border-t border-gray-800 pt-4">
                  <div>
                    <span className="block text-xs text-gray-500 mb-0.5">PRICE</span>
                    <span className="text-lg font-light text-white">${deal.price}</span>
                  </div>
                  <a 
                    href={deal.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs bg-purple-900/20 hover:bg-purple-600 text-purple-300 hover:text-white px-4 py-2 rounded-full transition-all duration-300"
                  >
                    VIEW
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {deals.length === 0 && (
          <div className="text-center py-24">
            <div className="inline-block p-4 rounded-full bg-gray-900 mb-4">
              <Diamond className="h-8 w-8 text-gray-700" />
            </div>
            <h3 className="text-lg font-light text-gray-400">Curating Collection...</h3>
          </div>
        )}
      </main>
    </div>
  );
}
