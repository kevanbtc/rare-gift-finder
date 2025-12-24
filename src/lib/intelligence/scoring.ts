import { Deal, PriceHistory } from '@prisma/client';

export interface DealIntelligence {
  volatilityScore: number; // 0-100 (High = price changes often)
  rarityScore: number; // 0-100 (High = rarely seen)
  discountScore: number; // 0-100 (High = deep discount vs history)
  overallScore: number; // 0-100
}

export function calculateDealIntelligence(deal: Deal & { priceHistory: PriceHistory[] }): DealIntelligence {
  const history = deal.priceHistory;
  
  // 1. Discount Score
  // Compare current price to the max price seen in history (or original price)
  const currentPrice = deal.price;
  // If no history, use originalPrice as the only history point
  const maxPrice = history && history.length > 0 
    ? Math.max(...history.map(h => h.price), deal.originalPrice)
    : deal.originalPrice;
  
  let discountScore = 0;
  if (maxPrice > 0) {
    const discountPercent = ((maxPrice - currentPrice) / maxPrice) * 100;
    discountScore = Math.min(100, Math.max(0, discountPercent));
  }

  // 2. Volatility Score
  let volatilityScore = 0;
  if (history && history.length > 1) {
    // Calculate standard deviation of prices
    const prices = history.map(h => h.price);
    const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
    const variance = prices.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / prices.length;
    const stdDev = Math.sqrt(variance);
    
    // Normalize volatility. If stdDev is 20% of mean, that's high volatility (100 score)
    const cv = mean > 0 ? stdDev / mean : 0; // Coefficient of Variation
    volatilityScore = Math.min(100, cv * 500); // 0.2 * 500 = 100
  }

  // 3. Rarity Score
  // Simple heuristic: If it's in stock, it's less rare. 
  // If we had "out of stock" history, we could calculate % availability.
  // For now, we'll give a bonus if it's a "rare" category or high confidence.
  let rarityScore = 50;
  if (!deal.inStock) rarityScore = 90; // Hard to find
  else rarityScore = 10; // Available right now

  // Overall Score
  // Weighted average: Discount is king for users, Volatility implies opportunity
  const overallScore = (discountScore * 0.7) + (volatilityScore * 0.2) + (rarityScore * 0.1);

  return {
    volatilityScore: Math.round(volatilityScore),
    rarityScore: Math.round(rarityScore),
    discountScore: Math.round(discountScore),
    overallScore: Math.round(overallScore)
  };
}
