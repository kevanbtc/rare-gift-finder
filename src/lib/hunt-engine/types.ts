// src/lib/hunt-engine/types.ts

export interface HuntSourceConfig {
  id: string;
  name: string;
  baseUrl: string;
  type: 'retailer' | 'marketplace' | 'direct';
  selectors: {
    productItem: string;
    title: string;
    price: string;
    stockStatus: string;
    image?: string;
  };
  headers?: Record<string, string>;
}

export interface HuntResult {
  sourceId: string;
  url: string;
  title: string;
  price: number;
  currency: string;
  inStock: boolean;
  stockLevel?: string; // '10+', 'Low Stock', etc.
  foundAt: Date;
  metadata: Record<string, any>;
  productId?: string;
  imageUrl?: string;
}

export interface HuntJob {
  id: string;
  query: string;
  sources: string[]; // List of source IDs to check
  priority: 'high' | 'normal' | 'low';
}
