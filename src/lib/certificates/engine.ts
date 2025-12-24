
import { prisma } from '../prisma';
import { whop } from '../whop/client';
import crypto from 'crypto';

export class CertificateEngine {
  
  // 1. Mint a Certificate (NFT)
  async mintCertificate(userId: string, dealId: string) {
    // A. Verify User & Subscription via Whop
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    // Check Whop status (Mocked or Real)
    const membership = user.whopUserId ? await whop.checkMembership(user.whopUserId) : user.subscription;
    
    // B. Verify Deal
    const deal = await prisma.deal.findUnique({ where: { id: dealId } });
    if (!deal) throw new Error('Deal not found');

    // C. Check Entitlement (Simple Logic)
    if (membership === 'FREE' && deal.category === 'gas') {
      throw new Error('Gas deals require PRO or ELITE tier');
    }

    // D. Generate Metadata & Signature
    const metadata = {
      type: deal.category === 'gas' ? 'fuel_discount' : 'coupon',
      provider: deal.store,
      value: deal.discountAmount || 'Unknown',
      region: 'USA', // Dynamic in real app
      max_usage: 1,
      tier: membership
    };

    const signature = this.generateSignature(userId, dealId, metadata);
    const qrData = `whop-cert:${signature}`;

    // E. Create Record
    const cert = await prisma.certificate.create({
      data: {
        userId,
        dealId,
        type: deal.category === 'gas' ? 'GAS' : 'COUPON',
        status: 'ACTIVE',
        metadata: JSON.stringify(metadata),
        signature,
        qrCodeData: qrData,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      }
    });

    console.log(`✅ Minted Certificate ${cert.id} for User ${userId}`);
    return cert;
  }

  // 2. Redeem (Off-Chain)
  async redeemCertificate(certId: string) {
    const cert = await prisma.certificate.findUnique({ where: { id: certId } });
    if (!cert) throw new Error('Certificate not found');

    if (cert.status !== 'ACTIVE') throw new Error(`Certificate is ${cert.status}`);
    if (cert.expiresAt < new Date()) throw new Error('Certificate expired');

    // Mark as redeemed
    const updated = await prisma.certificate.update({
      where: { id: certId },
      data: {
        status: 'REDEEMED',
        redeemedAt: new Date()
      }
    });

    console.log(`🎟️ Redeemed Certificate ${certId}`);
    return updated;
  }

  private generateSignature(userId: string, dealId: string, metadata: any) {
    const payload = `${userId}:${dealId}:${JSON.stringify(metadata)}:${Date.now()}`;
    return crypto.createHmac('sha256', process.env.WHOP_API_KEY || 'secret').update(payload).digest('hex');
  }
}

export const certificateEngine = new CertificateEngine();
