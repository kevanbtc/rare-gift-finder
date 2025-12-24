import { Deal, VerificationStatus } from './types';
import { prisma } from '../lib/prisma';
import { calculateDealIntelligence } from '../lib/intelligence/scoring';

// Configuration for the "Ultimate System"
const MAX_PRICE = 500;
const MIN_CONFIDENCE = 85; // Only show items we are very sure about

export async function getVerifiedDeals(tag?: 'konnor' | 'kaci' | 'yoda'): Promise<Deal[]> {
  // Fetch from Database (Prisma)
  // This scales to thousands of items easily
  
  const whereClause: any = {
    inStock: true,
    confidenceScore: {
      gte: MIN_CONFIDENCE,
    },
  };

  if (tag) {
    whereClause.tags = {
      contains: tag,
    };
    
    // Apply price constraint for non-Yoda tags
    if (tag !== 'yoda') {
      whereClause.price = {
        lte: MAX_PRICE,
      };
    }
  }

  const deals = await prisma.deal.findMany({
    where: whereClause,
    include: {
      priceHistory: {
        orderBy: { timestamp: 'asc' }
      }
    },
    orderBy: {
      confidenceScore: 'desc',
    },
    take: 100, // Limit for UI performance, but DB has more
  });

  return deals.map(deal => {
    const intelligence = calculateDealIntelligence(deal);

    return {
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
      priceHistory: deal.priceHistory.map(ph => ({ price: ph.price, timestamp: ph.timestamp })),
      intelligence
    };
  });
}

