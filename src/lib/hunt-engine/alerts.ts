import { HuntResult } from './types';

export type AlertChannel = 'console' | 'discord' | 'email';

export interface AlertConfig {
  minScore: number;
  channels: AlertChannel[];
  webhookUrl?: string; // For Discord/Slack
}

export class AlertManager {
  private config: AlertConfig;

  constructor(config: AlertConfig) {
    this.config = config;
  }

  async processResults(results: (HuntResult & { score: number })[]) {
    const highValueFinds = results.filter(r => r.score >= this.config.minScore);

    if (highValueFinds.length === 0) return;

    for (const find of highValueFinds) {
      await this.sendAlert(find);
    }
  }

  private async sendAlert(find: HuntResult & { score: number }) {
    const message = `🚨 HIGH SIGNAL DETECTED [${find.score.toFixed(1)}/100]
📦 ${find.title}
💰 $${find.price}
🔗 ${find.url}
SOURCE: ${find.sourceId}
METADATA: ${JSON.stringify(find.metadata)}
`;

    if (this.config.channels.includes('console')) {
      console.log('\n' + '='.repeat(50));
      console.log(message);
      console.log('='.repeat(50) + '\n');
    }

    if (this.config.channels.includes('discord') && this.config.webhookUrl) {
      // Placeholder for Discord Webhook implementation
      // await fetch(this.config.webhookUrl, { ... })
      console.log('(Simulated Discord Alert Sent)');
    }
  }
}

// Default instance for the app
export const alertManager = new AlertManager({
  minScore: 85, // Only alert on very high quality signals
  channels: ['console']
});
