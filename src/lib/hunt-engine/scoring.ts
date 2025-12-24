// src/lib/hunt-engine/scoring.ts
import { HuntResult } from './types';

const SOURCE_TRUST: Record<string, number> = {
  'microcenter': 0.95,
  'bestbuy': 0.90,
  'newegg': 0.85,
  'amazon': 0.80,
  'unknown': 0.5
};

export interface ScoreResult {
  totalScore: number; // 0-100
  breakdown: {
    source: number;
    availability: number;
    freshness: number;
    price: number;
  };
}

export function calculateSignalScore(result: HuntResult): ScoreResult {
  // 1. Source Trust (30%)
  // Trusted retailers get higher weight
  const trust = SOURCE_TRUST[result.sourceId] || SOURCE_TRUST['unknown'];
  const sourceScore = trust * 100;

  // 2. Availability (40%)
  // If out of stock, the deal is effectively dead for immediate hunting
  const availabilityScore = result.inStock ? 100 : 0;

  // 3. Freshness (20%)
  // Decay signal value over time. 
  // 100 at 0 mins, 0 at 60 mins.
  const now = new Date().getTime();
  const found = result.foundAt.getTime();
  const ageMinutes = (now - found) / (1000 * 60);
  const freshnessScore = Math.max(0, 100 - (ageMinutes * (100/60)));

  // 4. Price/Value (10%)
  // Without a canonical MSRP database yet, we use a neutral baseline.
  // In v2, this will compare result.price vs avg_market_price.
  const priceScore = 80; 

  // Weighted Total
  const total = (
    (sourceScore * 0.30) +
    (availabilityScore * 0.40) +
    (freshnessScore * 0.20) +
    (priceScore * 0.10)
  );

  return {
    totalScore: Math.round(total),
    breakdown: {
      source: sourceScore,
      availability: availabilityScore,
      freshness: freshnessScore,
      price: priceScore
    }
  };
}
