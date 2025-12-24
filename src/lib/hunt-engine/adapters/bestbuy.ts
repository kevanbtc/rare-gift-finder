// src/lib/hunt-engine/adapters/bestbuy.ts
import { BaseAdapter } from './base';
import { HuntResult } from '../types';
import * as cheerio from 'cheerio';

export class BestBuyAdapter extends BaseAdapter {
  constructor() {
    super({
      id: 'bestbuy',
      name: 'Best Buy',
      baseUrl: 'https://www.bestbuy.com',
      type: 'retailer',
      selectors: {
        productItem: '.sku-item',
        title: '.sku-header a',
        price: '.priceView-customer-price span',
        stockStatus: '.add-to-cart-button'
      },
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      }
    });
  }

  async search(query: string): Promise<HuntResult[]> {
    console.log(`[BestBuy] Searching for: ${query}`);
    const searchUrl = `${this.config.baseUrl}/site/searchpage.jsp?st=${encodeURIComponent(query)}`;
    
    try {
      const response = await fetch(searchUrl, {
        headers: this.config.headers
      });

      if (!response.ok) {
        console.error(`[BestBuy] Failed to fetch: ${response.status} ${response.statusText}`);
        return [];
      }

      const html = await response.text();
      const $ = cheerio.load(html);
      const results: HuntResult[] = [];

      // BestBuy's HTML structure varies, but we target the list items
      $('.sku-item').each((_, element) => {
        const titleEl = $(element).find('.sku-header a');
        const priceEl = $(element).find('.priceView-customer-price span').first();
        const addToCartBtn = $(element).find('.add-to-cart-button');
        
        const title = titleEl.text().trim();
        const relativeUrl = titleEl.attr('href');
        const priceText = priceEl.text().trim();
        const isSoldOut = addToCartBtn.text().toLowerCase().includes('sold out');
        
        if (title && priceText && relativeUrl) {
          const price = this.normalizePrice(priceText);
          
          // GPU Specific Metadata Extraction
          const isGpu = title.toLowerCase().includes('rtx') || title.toLowerCase().includes('rx');
          const chipset = title.match(/(RTX\s\d{4}[a-zA-Z]*|RX\s\d{4}[a-zA-Z]*)/i)?.[0] || 'Unknown';
          const vram = title.match(/(\d{1,2})GB/i)?.[0] || 'Unknown';
          const sku = $(element).attr('data-sku-id');
          const imageUrl = $(element).find('img').attr('src');

          results.push({
            sourceId: this.getId(),
            url: `${this.config.baseUrl}${relativeUrl}`,
            title: title,
            price: price,
            currency: 'USD',
            inStock: !isSoldOut,
            stockLevel: isSoldOut ? 'Out of Stock' : 'Available',
            foundAt: new Date(),
            productId: sku,
            imageUrl: imageUrl,
            metadata: {
              sku,
              category: isGpu ? 'gpu' : 'general',
              chipset,
              vram
            }
          });
        }
      });

      console.log(`[BestBuy] Found ${results.length} items`);
      return results;

    } catch (error) {
      console.error(`[BestBuy] Error parsing results:`, error);
      return [];
    }
  }

  async verifyStock(url: string): Promise<boolean> {
    try {
      const response = await fetch(url, { headers: this.config.headers });
      const html = await response.text();
      const $ = cheerio.load(html);
      
      const addToCartBtn = $('.add-to-cart-button');
      const buttonText = addToCartBtn.text().toLowerCase();
      
      return !buttonText.includes('sold out') && buttonText.length > 0;
    } catch (error) {
      console.error(`[BestBuy] Error verifying stock:`, error);
      return false;
    }
  }
}
