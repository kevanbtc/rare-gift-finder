import { prisma } from './prisma';
import { layer1 } from './layer1/mint';

export async function processWeeklyAllowance() {
  const wallets = await prisma.wallet.findMany();
  
  for (const wallet of wallets) {
    // Weekly allowance logic: 100 Native Tokens
    const amount = 100;
    
    await prisma.$transaction([
      prisma.wallet.update({
        where: { id: wallet.id },
        data: { balanceNative: { increment: amount } }
      }),
      prisma.transaction.create({
        data: {
          walletId: wallet.id,
          type: 'ALLOWANCE',
          amount: amount,
          currency: 'NATIVE',
          description: 'Weekly TEV Generation Allowance'
        }
      })
    ]);
  }
}

export async function mintAndFractionalizeDeal(dealId: string) {
  const deal = await prisma.deal.findUnique({ where: { id: dealId } });
  if (!deal) throw new Error('Deal not found');

  // 1. Mint on Layer 1 (Rust)
  const mintResult = await layer1.mintAsset({
    title: deal.title,
    tev: deal.tevScore,
    source: deal.url
  });

  // 2. Vault
  await layer1.vaultAsset(mintResult.hash);

  // 3. Fractionalize
  const valuation = (deal.tevScore || 0) * 10; // Simple valuation model
  const shares = 1000;
  await layer1.fractionalize({
    assetId: mintResult.hash,
    totalShares: shares,
    initialValuation: valuation
  });

  // 4. Record in DB
  await prisma.vaultItem.create({
    data: {
      dealId: deal.id,
      mintHash: mintResult.hash,
      tevValue: deal.tevScore || 0,
      fractionalizedAmount: shares
    }
  });

  // 5. Distribute Commission (10% to owner if tagged)
  if (deal.tags) {
    const tags = deal.tags.split(',');
    for (const tag of tags) {
      const cleanTag = tag.trim().toLowerCase();
      const domain = `.${cleanTag}`;
      
      const wallet = await prisma.wallet.findUnique({ where: { domain } });
      if (wallet) {
        const commission = shares * 0.1;
        await prisma.$transaction([
          prisma.wallet.update({
            where: { id: wallet.id },
            data: { balanceNative: { increment: commission } }
          }),
          prisma.transaction.create({
            data: {
              walletId: wallet.id,
              type: 'COMMISSION',
              amount: commission,
              currency: 'NATIVE',
              description: `Commission for deal ${deal.title.substring(0, 20)}...`
            }
          })
        ]);
      }
    }
  }

  return mintResult;
}

export async function convertToStable(walletId: string, amount: number) {
  const wallet = await prisma.wallet.findUnique({ where: { id: walletId } });
  if (!wallet || wallet.balanceNative < amount) throw new Error('Insufficient funds');

  const rate = 0.5; // 1 Native = 0.5 Stable
  const stableAmount = amount * rate;

  await prisma.$transaction([
    prisma.wallet.update({
      where: { id: walletId },
      data: { 
        balanceNative: { decrement: amount },
        balanceStable: { increment: stableAmount }
      }
    }),
    prisma.transaction.create({
      data: {
        walletId: walletId,
        type: 'CONVERSION',
        amount: -amount,
        currency: 'NATIVE',
        description: `Converted to ${stableAmount} Stable`
      }
    }),
    prisma.transaction.create({
      data: {
        walletId: walletId,
        type: 'CONVERSION',
        amount: stableAmount,
        currency: 'STABLE',
        description: `Converted from ${amount} Native`
      }
    })
  ]);

  return stableAmount;
}
