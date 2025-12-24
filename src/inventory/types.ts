export type VerificationStatus = 'verified-in-store' | 'high-confidence' | 'likely-stock' | 'unknown';

export interface Deal {
  id: string;
  title: string;
  price: number;
  originalPrice: number;
  store: string;
  location: string;
  inStock: boolean;
  url: string;
  foundAt: Date;
  lastVerified?: Date;
  verificationStatus: VerificationStatus;
  category: 'system' | 'component' | 'peripheral' | 'audio' | 'home-goods' | 'automotive' | 'fashion' | 'mobile';
  confidenceScore: number; // 0-100
  tags: ('konnor' | 'kaci' | 'yoda')[];
  networkSource?: 'ipfs' | 'web3-gateway' | 'direct';
  
  // TEV Fields
  tevScore?: number; // 0-100 Normalized TEV
  trustScore?: number; // 0-1
  availabilityScore?: number; // 0-1
  fakeSaleScore?: number; // 0-1
  monetizationValue?: number; // Estimated revenue
  verifiedAt?: Date;

  // Phase 1 & 2 Extensions
  productId?: string;
  imageUrl?: string;
  priceHistory?: { price: number; timestamp: Date }[];
  intelligence?: {
    volatilityScore: number;
    rarityScore: number;
    discountScore: number;
    overallScore: number;
  };
}

export interface HuntRequest {
  id: string;
  query: string;
  category: string;
  location: {
    zip: string;
    radiusMiles: number;
  };
  deadline: "now" | "today" | "week";
  budget?: number;
  createdAt: string;
}

export interface HuntResult extends Deal {
  distanceMiles: number;
  urgencyScore?: number;
  deadline?: "now" | "today" | "week";
}
