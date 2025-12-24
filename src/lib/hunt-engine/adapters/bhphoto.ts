import * as cheerio from 'cheerio';
import { BaseAdapter } from './base';
import { HuntResult } from '../types';

export class BHPhotoAdapter extends BaseAdapter {
  constructor() {
    super({
      id: 'bhphoto',
      name: 'B&H Photo',
      baseUrl: 'https://www.bhphotovideo.com',
      type: 'retailer',
      selectors: {
        productItem: '[data-selenium="mini-product-page"]',
        title: '[data-selenium="product-title"]',
        price: '[data-selenium="price"]',
        stockStatus: '[data-selenium="addToCartButton"]'
      },
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
  }

  async verifyStock(url: string): Promise<boolean> {
    // Simple check for now
    try {
      const html = await this.fetchPage(url);
      return !html.includes('Notify When Available') && !html.includes('Discontinued');
    } catch {
      return false;
    }
  }

  async search(query: string): Promise<HuntResult[]> {
    const searchUrl = `${this.config.baseUrl}/c/search?Ntt=${encodeURIComponent(query)}`;
    const results: HuntResult[] = [];

    try {
      const html = await this.fetchPage(searchUrl);
      const $ = cheerio.load(html);

      // B&H Product Listing
      $('[data-selenium="mini-product-page"]').each((_, element) => {
        const titleEl = $(element).find('[data-selenium="product-title"]');
        const priceEl = $(element).find('[data-selenium="price"]');
        const linkEl = $(element).find('[data-selenium="mini-product-page-product-link"]');
        const addToCartBtn = $(element).find('[data-selenium="addToCartButton"]');

        const title = titleEl.text().trim();
        const relativeUrl = linkEl.attr('href');
        const priceText = priceEl.text().trim();
        
        // B&H specific stock check
        const isNotify = addToCartBtn.text().toLowerCase().includes('notify');
        const isUnavailable = addToCartBtn.text().toLowerCase().includes('unavailable');
        const isSoldOut = isNotify || isUnavailable;

        if (title && priceText && relativeUrl) {
          const price = this.normalizePrice(priceText);

          // GPU Metadata
          const isGpu = title.toLowerCase().includes('rtx') || title.toLowerCase().includes('rx');
          
          results.push({
            sourceId: this.getId(),
            url: `${this.config.baseUrl}${relativeUrl}`,
            title: title,
            price: price,
            currency: 'USD',
            inStock: !isSoldOut,
            stockLevel: isSoldOut ? 'Out of Stock' : 'Available',
            foundAt: new Date(),
            metadata: {
              category: isGpu ? 'gpu' : 'general',
              sku: $(element).attr('data-item-number')
            }
          });
        }
      });
    } catch (error) {
      console.error(`[B&H] Error hunting for ${query}:`, error);
    }

    return results;
  }
}
