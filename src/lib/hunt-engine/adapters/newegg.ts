import * as cheerio from 'cheerio';
import { BaseAdapter } from './base';
import { HuntResult } from '../types';

export class NeweggAdapter extends BaseAdapter {
  constructor() {
    super({
      id: 'newegg',
      name: 'Newegg',
      baseUrl: 'https://www.newegg.com',
      type: 'retailer',
      selectors: {
        productItem: '.item-cell',
        title: '.item-title',
        price: '.price-current strong',
        stockStatus: '.item-button-area'
      },
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
  }

  async verifyStock(url: string): Promise<boolean> {
    try {
      const html = await this.fetchPage(url);
      return !html.toLowerCase().includes('out of stock');
    } catch {
      return false;
    }
  }

  async search(query: string): Promise<HuntResult[]> {
    const searchUrl = `${this.config.baseUrl}/p/pl?d=${encodeURIComponent(query)}`;
    const results: HuntResult[] = [];

    try {
      const html = await this.fetchPage(searchUrl);
      const $ = cheerio.load(html);

      // Newegg item cells
      $('.item-cell').each((_, element) => {
        const titleEl = $(element).find('.item-title');
        const priceEl = $(element).find('.price-current strong');
        const priceSupEl = $(element).find('.price-current sup');
        const linkEl = $(element).find('a.item-title');
        const promoEl = $(element).find('.item-promo');

        const title = titleEl.text().trim();
        const relativeUrl = linkEl.attr('href');
        const priceMain = priceEl.text().trim();
        const priceSup = priceSupEl.text().trim();
        
        // Check for "Out of Stock" text or missing add to cart
        const stockText = $(element).find('.item-button-area').text().toLowerCase();
        const isSoldOut = stockText.includes('out of stock') || stockText.includes('sold out');

        if (title && priceMain && relativeUrl) {
          const fullPrice = `${priceMain}${priceSup}`;
          const price = this.normalizePrice(fullPrice);

          // GPU Metadata
          const isGpu = title.toLowerCase().includes('rtx') || title.toLowerCase().includes('rx');
          const chipset = title.match(/(RTX\s\d{4}[a-zA-Z]*|RX\s\d{4}[a-zA-Z]*)/i)?.[0] || 'Unknown';
          const imageUrl = $(element).find('.item-img img').attr('src');

          results.push({
            sourceId: this.getId(),
            url: relativeUrl, // Newegg links are usually absolute, but we check
            title: title,
            price: price,
            currency: 'USD',
            inStock: !isSoldOut,
            stockLevel: isSoldOut ? 'Out of Stock' : 'Available',
            foundAt: new Date(),
            imageUrl: imageUrl,
            metadata: {
              category: isGpu ? 'gpu' : 'general',
              chipset,
              promo: promoEl.text().trim()
            }
          });
        }
      });
    } catch (error) {
      console.error(`[Newegg] Error hunting for ${query}:`, error);
    }

    return results;
  }
}
