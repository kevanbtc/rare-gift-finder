import { prisma } from '../prisma';
import { DiscordChannel } from './channels/discord';
import { TelegramChannel } from './channels/telegram';
import { calculateDealIntelligence } from '../intelligence/scoring';
import { generateDealSummary, analyzeDealDeeply } from '../intelligence/ai';

export class NotificationManager {
  private discord?: DiscordChannel;
  private telegram?: TelegramChannel;

  constructor() {
    if (process.env.DISCORD_TOKEN && process.env.DISCORD_CHANNEL_ID) {
      this.discord = new DiscordChannel(process.env.DISCORD_TOKEN, process.env.DISCORD_CHANNEL_ID);
    }
    if (process.env.TELEGRAM_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      this.telegram = new TelegramChannel(process.env.TELEGRAM_TOKEN, process.env.TELEGRAM_CHAT_ID);
    }
  }

  async broadcastHighValueDeal(deal: any) {
    const intelligence = calculateDealIntelligence(deal);
    
    // Only broadcast truly great deals
    if (intelligence.overallScore > 70) {
      console.log(`📢 Broadcasting High Value Deal: ${deal.title}`);
      
      // Enrich with AI summary and deep analysis
      const aiSummary = await generateDealSummary(deal.title, deal.price, deal.category);
      const aiAnalysis = await analyzeDealDeeply(deal.title, deal.price, deal.category); // Using category as description for now if desc is missing
      
      console.log(`   🤖 AI Insight: ${aiSummary}`);

      if (this.discord) await this.discord.sendDeal(deal, intelligence, aiAnalysis);
      if (this.telegram) await this.telegram.sendDeal(deal, intelligence, aiAnalysis);
    }
  }

  async processAlerts() {
    console.log('🔔 Checking for price alerts...');
    
    // 1. Get all active alerts
    const alerts = await prisma.alert.findMany({
      where: { active: true },
      include: {
        user: true
      }
    });

    if (alerts.length === 0) return;

    // 2. Check each alert
    for (const alert of alerts) {
      // Assuming target is dealId for PRICE_DROP
      if (alert.type === 'PRICE_DROP') {
        const deal = await prisma.deal.findUnique({
          where: { id: alert.target },
          include: { priceHistory: true } // Needed for scoring
        });

        if (deal && deal.price <= (alert.threshold || 0)) {
          await this.sendNotification(alert.user.email, deal, alert.threshold || 0);
          
          // Deactivate alert after firing
          await prisma.alert.update({
            where: { id: alert.id },
            data: { active: false }
          });
        }
      }
    }
  }

  private async sendNotification(email: string, deal: any, threshold: number) {
    // In a real app, use Resend/SendGrid here
    console.log(`
    📧 EMAIL SENT TO: ${email}
    SUBJECT: Price Drop Alert: ${deal.title}
    BODY:
      Good news! The price for ${deal.title} has dropped to $${deal.price}.
      This is below your threshold of $${threshold}.
      
      Buy now: ${deal.url}
    `);
  }
}

export const notificationManager = new NotificationManager();
