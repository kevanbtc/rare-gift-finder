import { prisma } from '../../../lib/prisma';
import { calculateDealIntelligence } from '../../../lib/intelligence/scoring';
import { PriceHistoryChart } from '../../../components/PriceHistoryChart';
import { DealActions } from '../../../components/DealActions';
import { ArrowLeft, ShieldCheck, Activity } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function DealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deal = await prisma.deal.findUnique({
    where: { id },
    include: {
      priceHistory: {
        orderBy: { timestamp: 'asc' }
      }
    }
  });

  if (!deal) notFound();

  const intelligence = calculateDealIntelligence(deal);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center text-gray-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Feed
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-8">
            
            {/* Header */}
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <span className="px-2 py-1 bg-green-900/30 text-green-400 text-xs font-mono border border-green-500/30 rounded">
                  {deal.store.toUpperCase()}
                </span>
                <span className="px-2 py-1 bg-gray-800 text-gray-400 text-xs font-mono border border-gray-700 rounded">
                  {deal.category.toUpperCase()}
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">
                {deal.title}
              </h1>
              <div className="flex items-baseline space-x-4">
                <span className="text-4xl font-bold text-green-400 font-mono">
                  ${deal.price}
                </span>
                {deal.originalPrice > deal.price && (
                  <span className="text-xl text-gray-600 line-through font-mono">
                    ${deal.originalPrice}
                  </span>
                )}
              </div>
            </div>

            {/* Image (Placeholder if none) */}
            <div className="aspect-video bg-gray-800 rounded-lg border border-gray-700 flex items-center justify-center overflow-hidden relative">
              {deal.imageUrl ? (
                <img src={deal.imageUrl} alt={deal.title} className="object-contain w-full h-full" />
              ) : (
                <div className="text-gray-600 font-mono">NO_IMAGE_DATA</div>
              )}
              {deal.inStock ? (
                <div className="absolute top-4 right-4 px-3 py-1 bg-green-500 text-black font-bold text-sm rounded shadow-lg">
                  IN STOCK
                </div>
              ) : (
                <div className="absolute top-4 right-4 px-3 py-1 bg-red-500 text-white font-bold text-sm rounded shadow-lg">
                  SOLD OUT
                </div>
              )}
            </div>

            {/* Price History Chart */}
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-blue-400" />
                Price History
              </h3>
              <PriceHistoryChart data={deal.priceHistory} />
            </div>

          </div>

          {/* Sidebar / Intelligence */}
          <div className="space-y-6">
            
            {/* Intelligence Card */}
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                <ShieldCheck className="w-5 h-5 mr-2 text-purple-400" />
                Deal Intelligence
              </h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Deal Score</span>
                    <span className="text-white font-mono">{intelligence.overallScore}/100</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${intelligence.overallScore}%` }}></div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="bg-gray-900/50 p-3 rounded border border-gray-700">
                    <div className="text-xs text-gray-500 mb-1">VOLATILITY</div>
                    <div className={`text-xl font-mono font-bold ${intelligence.volatilityScore > 50 ? 'text-yellow-400' : 'text-gray-300'}`}>
                      {intelligence.volatilityScore}
                    </div>
                  </div>
                  <div className="bg-gray-900/50 p-3 rounded border border-gray-700">
                    <div className="text-xs text-gray-500 mb-1">RARITY</div>
                    <div className={`text-xl font-mono font-bold ${intelligence.rarityScore > 80 ? 'text-orange-400' : 'text-gray-300'}`}>
                      {intelligence.rarityScore}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <DealActions 
              dealId={deal.id} 
              dealUrl={deal.url} 
              currentPrice={deal.price} 
            />

          </div>
        </div>
      </div>
    </div>
  );
}
