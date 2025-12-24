// src/lib/hunt-engine/engine.ts
import { HuntJob, HuntResult } from './types';
import { BaseAdapter } from './adapters/base';
import { MicroCenterAdapter } from './adapters/microcenter';
import { BestBuyAdapter } from './adapters/bestbuy';
import { NeweggAdapter } from './adapters/newegg';
import { BHPhotoAdapter } from './adapters/bhphoto';
import { processFoundDeals } from './processor';

export class HuntEngine {
  private adapters: Map<string, BaseAdapter> = new Map();
  private queue: HuntJob[] = [];
  private activeJobs = 0;
  private MAX_CONCURRENT_JOBS = 5;

  constructor() {
    this.registerAdapter(new MicroCenterAdapter());
    this.registerAdapter(new BestBuyAdapter());
    this.registerAdapter(new NeweggAdapter());
    this.registerAdapter(new BHPhotoAdapter());
  }

  registerAdapter(adapter: BaseAdapter) {
    this.adapters.set(adapter.getId(), adapter);
  }

  async addJob(job: HuntJob) {
    console.log(`[HuntEngine] Job added: ${job.id} for query "${job.query}"`);
    this.queue.push(job);
    this.processQueue();
  }

  private async processQueue() {
    if (this.queue.length === 0) return;
    
    while (this.activeJobs < this.MAX_CONCURRENT_JOBS && this.queue.length > 0) {
      const job = this.queue.shift();
      if (job) {
        this.activeJobs++;
        this.executeJob(job).then(async (results) => {
            await processFoundDeals(results);
        }).finally(() => {
          this.activeJobs--;
          this.processQueue();
        });
      }
    }
  }

  private async executeJob(job: HuntJob): Promise<HuntResult[]> {
    console.log(`[HuntEngine] Executing job ${job.id}...`);
    const results: HuntResult[] = [];

    // If no specific sources requested, use all
    const sourcesToUse = job.sources.length > 0 
      ? job.sources 
      : Array.from(this.adapters.keys());

    // Execute in parallel with concurrency limit (simulated)
    const promises = sourcesToUse.map(async (sourceId) => {
      const adapter = this.adapters.get(sourceId);
      if (adapter) {
        try {
          const adapterResults = await adapter.search(job.query);
          results.push(...adapterResults);
        } catch (e) {
          console.error(`[HuntEngine] Error in adapter ${sourceId}:`, e);
        }
      }
    });

    await Promise.all(promises);
    console.log(`[HuntEngine] Job ${job.id} completed. Found ${results.length} items.`);
    return results;
  }

  // Public method to run a search immediately (for API)
  async runImmediate(query: string): Promise<HuntResult[]> {
    const job: HuntJob = {
      id: `immediate-${Date.now()}`,
      query,
      sources: [],
      priority: 'high'
    };
    return this.executeJob(job);
  }
}

export const huntEngine = new HuntEngine();
