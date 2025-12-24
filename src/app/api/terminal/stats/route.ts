import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // 1. Calculate Treasury Balance (Sum of all wallets)
    const wallets = await prisma.wallet.findMany();
    const treasuryBalance = wallets.reduce((acc, wallet) => {
      return acc + wallet.balanceFiat + (wallet.balanceStable * 1) + (wallet.balanceNative * 0.5); // Assuming 1 Native = $0.50 for now
    }, 0);

    // 2. Count Deals Found
    const dealsFound = await prisma.deal.count();

    // 3. Calculate Network Load (based on logs in last 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentLogsCount = await prisma.agentLog.count({
      where: {
        timestamp: {
          gte: fiveMinutesAgo
        }
      }
    });
    // Normalize load 0-100. Say 50 logs in 5 mins is 100% load.
    const networkLoad = Math.min(Math.round((recentLogsCount / 50) * 100), 100);

    return NextResponse.json({
      treasuryBalance,
      activeAgents: 3, // Konnor, Kaci, Yoda
      dealsFound,
      networkLoad
    });
  } catch (error) {
    console.error('Failed to fetch terminal stats:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
