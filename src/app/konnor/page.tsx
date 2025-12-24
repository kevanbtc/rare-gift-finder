import { getVerifiedDeals } from '../../inventory/manager';
import { Deal } from '../../inventory/types';
import { Shield, Target, Crosshair, Wifi } from 'lucide-react';

export const revalidate = 60;

export default async function KonnorPage() {
  const deals = await getVerifiedDeals('konnor');

  return (
    <div className="min-h-screen bg-black text-gray-100 font-mono selection:bg-green-900 selection:text-green-100">
      
      {/* Header / HUD */}
      <header className="border-b border-green-900/30 bg-black/50 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]"></div>
            <h1 className="text-xl font-bold tracking-widest text-white">
              AGENT <span className="text-green-500">KONNOR</span>
            </h1>
          </div>
          <div className="flex items-center gap-6 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <Wifi size={14} />
              <span>UPLINK: STABLE</span>
            </div>
            <div className="flex items-center gap-2">
              <Target size={14} />
              <span>TARGETS: {deals.length}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        
        {/* Mission Briefing */}
        <div className="mb-12 p-6 border border-green-900/30 bg-green-900/5 rounded-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>
          <h2 className="text-green-400 text-sm font-bold mb-2 flex items-center gap-2">
            <Shield size={16} />
            MISSION PARAMETERS
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed max-w-3xl">
            Autonomous acquisition of high-durability assets and tactical gear. 
            Scanning sector 7G for price anomalies. 
            <span className="block mt-2 text-green-600">&gt;&gt; EXECUTE PROTOCOL: SECURE_ASSETS</span>
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {deals.map((deal) => (
            <div key={deal.id} className="group relative bg-gray-900/20 border border-gray-800 hover:border-green-500/50 transition-all duration-300 rounded-sm overflow-hidden">
              
              {/* Image Area */}
              <div className="aspect-video bg-gray-900 relative overflow-hidden">
                {deal.imageUrl ? (
                  <img 
                    src={deal.imageUrl} 
                    alt={deal.title}
                    className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity grayscale group-hover:grayscale-0"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-700">
                    <Crosshair size={48} />
                  </div>
                )}
                
                {/* Overlay Stats */}
                <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black to-transparent flex justify-between items-end">
                  <span className="text-xs font-bold text-green-400 bg-green-900/80 px-2 py-1 rounded">
                    {Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100)}% DROP
                  </span>
                </div>
              </div>

              {/* Intel */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-sm font-bold text-gray-200 line-clamp-1 group-hover:text-green-400 transition-colors">
                    {deal.title}
                  </h3>
                </div>
                
                <div className="flex justify-between items-center mb-4">
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500">ACQUISITION COST</span>
                    <span className="text-lg font-bold text-white">${deal.price}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-xs text-gray-500">MARKET VALUE</span>
                    <span className="text-sm text-gray-400 line-through">${deal.originalPrice}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                  <span className="text-[10px] text-gray-600 uppercase tracking-wider">
                    {deal.store} // {deal.location || 'REMOTE'}
                  </span>
                  <a 
                    href={deal.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs bg-gray-800 hover:bg-green-600 hover:text-black text-gray-300 px-3 py-1.5 rounded transition-colors uppercase font-bold"
                  >
                    Acquire
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {deals.length === 0 && (
          <div className="text-center py-24 border border-dashed border-gray-800 rounded-lg">
            <Crosshair className="mx-auto h-12 w-12 text-gray-700 mb-4" />
            <h3 className="text-lg font-medium text-gray-400">NO TARGETS FOUND</h3>
            <p className="text-gray-600 mt-2">Scanners are active. Stand by for updates.</p>
          </div>
        )}
      </main>
    </div>
  );
}
