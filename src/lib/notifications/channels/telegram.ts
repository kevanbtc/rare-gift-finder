import { Telegraf } from 'telegraf';

export class TelegramChannel {
  private bot: Telegraf;
  private chatId: string;

  constructor(token: string, chatId: string) {
    this.bot = new Telegraf(token);
    this.chatId = chatId;
  }

  async sendDeal(deal: any, intelligence: any, aiAnalysis?: any) {
    try {
      let message = `
🚨 *DEAL ALERT* 🚨

*${deal.title}*

💰 *Price:* $${deal.price}
📉 *Discount Score:* ${intelligence.discountScore}/100
🎯 *Confidence:* ${deal.confidenceScore}%
🏪 *Store:* ${deal.store}
`;

      if (aiAnalysis) {
        message += `
🔥 *Hype Score:* ${aiAnalysis.hype_score}/100
📈 *Resale:* ${aiAnalysis.resale_potential}
🤖 *Verdict:* ${aiAnalysis.verdict}
`;
      }

      message += `
[Buy Now](${deal.url})
      `;

      await this.bot.telegram.sendMessage(this.chatId, message, { parse_mode: 'Markdown' });
    } catch (error) {
      console.error('❌ Failed to send Telegram message:', error);
    }
  }
}
