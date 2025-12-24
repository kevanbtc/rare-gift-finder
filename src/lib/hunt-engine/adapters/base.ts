// src/lib/hunt-engine/adapters/base.ts
import { HuntResult, HuntSourceConfig } from '../types';

export abstract class BaseAdapter {
  protected config: HuntSourceConfig;

  constructor(config: HuntSourceConfig) {
    this.config = config;
  }

  abstract search(query: string): Promise<HuntResult[]>;
  abstract verifyStock(url: string): Promise<boolean>;

  protected normalizePrice(priceStr: string): number {
    return parseFloat(priceStr.replace(/[^0-9.]/g, ''));
  }

  protected async fetchPage(url: string): Promise<string> {
    const response = await fetch(url, {
      headers: this.config.headers
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
    }
    
    return response.text();
  }

  getId(): string {
    return this.config.id;
  }
}
