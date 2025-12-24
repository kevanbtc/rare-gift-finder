import { Deal, HuntRequest, HuntResult, VerificationStatus } from '../inventory/types';
import { calculateHuntTEV } from './tev';
import { prisma } from './prisma';
import { huntEngine } from './hunt-engine/engine';
import { calculateSignalScore } from './hunt-engine/scoring';
import { alertManager } from './hunt-engine/alerts';

export async function processHuntRequest(request: HuntRequest): Promise<HuntResult[]> {
  // 1. Trigger Live Hunt Engine (Crawlee/Scrapers)
  // This runs in parallel with DB search to find fresh stock
  const liveResults = await huntEngine.runImmediate(request.query);
  
  // 2. Score and Alert
  const scoredResults = liveResults.map(res => ({
    ...res,
    score: calculateSignalScore(res).totalScore
  }));

  // Fire and forget alerts (don't block the UI response)
  alertManager.processResults(scoredResults).catch(console.error);

  // 3. Persist fresh finds to DB so they appear in the search below
  for (const res of scoredResults) {
    // Only persist if the signal is strong enough (e.g. > 50)
    if (res.score > 50) {
      const exists = await prisma.deal.findFirst({ where: { url: res.url } });
      if (!exists) {
        await prisma.deal.create({
          data: {
            title: res.title,
            price: res.price,
            originalPrice: res.price, // Mock
            store: res.sourceId,
            location: 'Online',
            inStock: res.inStock,
            url: res.url,
            category: request.category || 'system',
            confidenceScore: res.score, // Use calculated score
            tags: 'generated,hunt-engine',
            verificationStatus: 'verified-in-store',
            tevScore: res.score // Use calculated score for TEV base
          }
        });
      } else {
        // Update existing deal with new signal
        await prisma.deal.update({
          where: { id: exists.id },
          data: {
            price: res.price,
            inStock: res.inStock,
            lastVerified: new Date(),
            confidenceScore: res.score,
            tevScore: res.score
          }
        });
      }
    }
  }

  // 2. Search DB for matches (now includes fresh finds)
  const deals = await prisma.deal.findMany({
    where: {
      OR: [
        { title: { contains: request.query } },
        { category: { contains: request.category } },
        { tags: { contains: request.query } }
      ],
      inStock: true,
    },
    take: 20,
    orderBy: {
      confidenceScore: 'desc',
    },
  });

  // 3. Map & Calculate TEV
  const results: HuntResult[] = deals.map(deal => {
    // Calculate Distance (Mock - since we don't have real geo-coords in DB yet)
    const distance = Math.round(Math.random() * request.location.radiusMiles * 10) / 10;
    
    // Map Prisma Deal to App Deal
    const appDeal: Deal = {
      ...deal,
      tags: deal.tags.split(',') as ('konnor' | 'kaci' | 'yoda')[],
      category: deal.category as any,
      verificationStatus: deal.verificationStatus as VerificationStatus,
      networkSource: deal.networkSource as any,
      tevScore: deal.tevScore ?? undefined,
      trustScore: deal.trustScore ?? undefined,
      availabilityScore: deal.availabilityScore ?? undefined,
      fakeSaleScore: deal.fakeSaleScore ?? undefined,
      monetizationValue: deal.monetizationValue ?? undefined,
      verifiedAt: deal.verifiedAt ?? undefined,
      productId: deal.productId ?? undefined,
      imageUrl: deal.imageUrl ?? undefined,
    };

    // Apply TEV with Urgency
    const tevDeal = calculateHuntTEV(appDeal, request.deadline);

    return {
      ...tevDeal,
      distanceMiles: distance
    };
  });

  // 4. Sort by TEV (High Value & Urgency First)
  return results.sort((a, b) => (b.tevScore || 0) - (a.tevScore || 0));
}

