import { huntEngine } from '../hunt-engine/engine';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class AgenticScheduler {
  private isRunning = false;
  private interval: NodeJS.Timeout | null = null;

  async start() {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log('🧠 Agentic Scheduler Started');

    // Initial seed
    this.generateAndScheduleJobs();

    // Loop
    this.interval = setInterval(() => {
      this.generateAndScheduleJobs();
    }, 10000); // Every 10 seconds, generate a batch of jobs
  }

  stop() {
    this.isRunning = false;
    if (this.interval) clearInterval(this.interval);
  }

  private async generateAndScheduleJobs() {
    try {
      console.log('🧠 Thinking of new hunt targets...');
      
      const prompt = `
      You are an autonomous deal hunting agent.
      Generate 5 specific search queries for high-resale value items available right now in the USA.
      Focus on: Electronics, Sneakers, Lego, Collectibles.
      Vary the queries to cover different niches.
      Return a JSON array of strings. Example: ["RTX 4090 price", "Jordan 1 Lost and Found", "Lego Rivendell sale"]
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: "You are a JSON generator." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" }
      });

      const content = response.choices[0].message.content;
      const result = JSON.parse(content || '{"queries": []}');
      const queries = result.queries || result.items || []; // Handle potential schema variations

      console.log(`🧠 Decided to hunt for: ${queries.join(', ')}`);

      for (const query of queries) {
        huntEngine.addJob({
          id: `auto-${Date.now()}-${Math.random().toString(36).substring(7)}`,
          query: query,
          sources: [], // All sources
          priority: 'normal'
        });
      }

    } catch (error) {
      console.error('🧠 Brain freeze:', error);
    }
  }
}

export const scheduler = new AgenticScheduler();
