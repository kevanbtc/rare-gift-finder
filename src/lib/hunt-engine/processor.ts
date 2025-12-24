import { HuntResult } from './types';
import { prisma } from '../prisma';
import { notificationManager } from '../notifications/manager';
import { calculateDealIntelligence } from '../intelligence/scoring';
import { attemptAutoBuy } from '../agents/buyer';

export async function processFoundDeals(results: HuntResult[]) {
  console.log(`[Processor] Processing ${results.length} results...`);

  for (const result of results) {
    try {
      // 1. Check if deal exists
      const existing = await prisma.deal.findFirst({
        where: { url: result.url }
      });

      if (existing) {
        // Update price history if changed
        if (existing.price !== result.price) {
          await prisma.priceHistory.create({
            data: {
              dealId: existing.id,
              price: result.price,
              timestamp: new Date()
            }
          });
          
          await prisma.deal.update({
            where: { id: existing.id },
            data: { price: result.price, lastVerified: new Date() }
          });
          
          // Re-evaluate for notifications if price dropped
          if (result.price < existing.price) {
             await notificationManager.broadcastHighValueDeal({ ...existing, price: result.price });
          }
        }
        continue;
      }

      // 2. Create new deal
      // We need to map HuntResult to Prisma Deal input
      // Assuming 'category' is guessed or generic for now
      const deal = await prisma.deal.create({
        data: {
          title: result.title,
          price: result.price,
          originalPrice: result.price, // Assume current is original for new finds
          store: result.sourceId,
          location: 'Online',
          verificationStatus: 'high-confidence',
          url: result.url,
          category: 'Uncategorized', // TODO: Use AI to categorize
          imageUrl: result.imageUrl,
          inStock: result.inStock,
          confidenceScore: 0, // Will be calculated
          tags: 'auto-discovered',
          priceHistory: {
            create: {
              price: result.price
            }
          }
        }
      });

      // 3. Score and Notify
      // We need to fetch it back with history to score properly, or just pass initial data
      const intelligence = calculateDealIntelligence(deal as any);
      
      await prisma.deal.update({
        where: { id: deal.id },
        data: { confidenceScore: intelligence.overallScore }
      });

      // Broadcast if good
      if (intelligence.overallScore > 70) {
        await notificationManager.broadcastHighValueDeal({ ...deal, confidenceScore: intelligence.overallScore });
      }

      // Auto-Buy if amazing
      if (intelligence.overallScore > 85) {
        await attemptAutoBuy(deal);
      }

    } catch (error) {
      console.error(`[Processor] Error processing deal ${result.url}:`, error);
    }
  }
}
