import { Client, GatewayIntentBits, TextChannel } from 'discord.js';

export class DiscordChannel {
  private client: Client;
  private isReady: boolean = false;
  private channelId: string;

  constructor(token: string, channelId: string) {
    this.channelId = channelId;
    this.client = new Client({
      intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
    });

    this.client.once('ready', () => {
      console.log(`🤖 Discord Bot Logged in as ${this.client.user?.tag}`);
      this.isReady = true;
    });

    this.client.login(token).catch(err => {
      console.error('❌ Discord Login Failed:', err.message);
    });
  }

  async sendDeal(deal: any, intelligence: any, aiAnalysis?: any) {
    if (!this.isReady) return;

    try {
      const channel = await this.client.channels.fetch(this.channelId) as TextChannel;
      if (channel) {
        const fields = [
            { name: 'Price', value: `$${deal.price}`, inline: true },
            { name: 'Discount', value: `${intelligence.discountScore}%`, inline: true },
            { name: 'Score', value: `${deal.confidenceScore}/100`, inline: true },
            { name: 'Store', value: deal.store, inline: true },
            { name: 'Volatility', value: intelligence.volatilityScore.toString(), inline: true },
            { name: 'Rarity', value: intelligence.rarityScore.toString(), inline: true },
        ];

        if (aiAnalysis) {
            fields.push({ name: '🔥 Hype Score', value: `${aiAnalysis.hype_score}/100`, inline: true });
            fields.push({ name: '📈 Resale', value: aiAnalysis.resale_potential, inline: true });
            fields.push({ name: '🤖 AI Verdict', value: aiAnalysis.verdict, inline: false });
        }

        const embed = {
          title: `🚨 DEAL ALERT: ${deal.title}`,
          url: deal.url,
          color: 0x4ade80, // Green
          fields: fields,
          footer: { text: 'Konnor Intelligence System' },
          timestamp: new Date().toISOString()
        };

        await channel.send({ embeds: [embed] });
      }
    } catch (error) {
      console.error('❌ Failed to send Discord message:', error);
    }
  }
}
