import { Deal } from '../inventory/types';

// TEV Configuration
const WEIGHTS = {
  receipt: 0.55,
  qr: 0.35,
  api: 0.30,
  community: 0.15,
  scraper: 0.40
};

const DECAY_LAMBDA = 0.05; // Decay factor per hour
const FAKE_SALE_THRESHOLD = 0.6;

/**
 * Calculates the Trusted Economic Value (TEV) score for a deal.
 * TEV(d) = EMV * T_decayed * A * (1-F) * (1 + gamma * D)
 */
export function calculateTEV(deal: Deal): Deal {
  const now = new Date();
  const hoursSinceVerification = deal.lastVerified 
    ? (now.getTime() - new Date(deal.lastVerified).getTime()) / (1000 * 60 * 60)
    : 24;

  // 1. Trust Score (T) with Decay
  // Base trust derived from verification status
  let baseTrust = 0.5;
  if (deal.verificationStatus === 'verified-in-store') baseTrust = 0.9;
  else if (deal.verificationStatus === 'high-confidence') baseTrust = 0.75;
  else if (deal.verificationStatus === 'likely-stock') baseTrust = 0.4;

  const trustDecayed = baseTrust * Math.exp(-DECAY_LAMBDA * hoursSinceVerification);

  // 2. Availability Probability (A)
  // Simple sigmoid-like decay based on time
  const availability = Math.max(0, 1 - (hoursSinceVerification * 0.1));

  // 3. Fake Sale Probability (F)
  // If price is close to original, F is low. If price is suspiciously low without verification, F is high.
  const discount = (deal.originalPrice - deal.price) / deal.originalPrice;
  let fakeSaleProb = 0.1;
  if (discount > 0.5 && deal.verificationStatus === 'unknown') fakeSaleProb = 0.8;
  
  // 4. Expected Monetizable Value (EMV)
  // Proxy: 5% of price is potential revenue/value
  const emv = deal.price * 0.05;

  // 5. TEV Calculation
  // We normalize this to a 0-100 score for the UI
  const rawTev = emv * trustDecayed * availability * (1 - fakeSaleProb);
  
  // Normalize: Assume a perfect deal is $500 * 0.05 * 1 * 1 * 1 = 25
  const normalizedTev = Math.min(100, (rawTev / 25) * 100);

  return {
    ...deal,
    tevScore: Math.round(normalizedTev),
    trustScore: trustDecayed,
    availabilityScore: availability,
    fakeSaleScore: fakeSaleProb,
    monetizationValue: emv
  };
}

/**
 * Calculates TEV with Urgency Weight for Hunt Requests.
 * TEV_hunt = TEV * U
 */
export function calculateHuntTEV(deal: Deal, deadline: "now" | "today" | "week"): Deal {
  const baseTevDeal = calculateTEV(deal);
  
  let urgencyWeight = 1.0;
  if (deadline === 'now') urgencyWeight = 1.5;
  else if (deadline === 'today') urgencyWeight = 1.2;

  const huntTevScore = Math.min(100, (baseTevDeal.tevScore || 0) * urgencyWeight);

  return {
    ...baseTevDeal,
    tevScore: Math.round(huntTevScore)
  };
}

export function applyTEVPolicy(deals: Deal[]): Deal[] {
  return deals.map(calculateTEV).filter(deal => {
    // Freeze Rules
    if ((deal.fakeSaleScore || 0) > FAKE_SALE_THRESHOLD) return false;
    if ((deal.availabilityScore || 0) < 0.2) return false;
    
    return true;
  }).sort((a, b) => (b.tevScore || 0) - (a.tevScore || 0));
}
