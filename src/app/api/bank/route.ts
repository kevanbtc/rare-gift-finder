import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { convertToStable, processWeeklyAllowance } from '@/lib/banking';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const domain = searchParams.get('domain');

  if (domain) {
    const wallet = await prisma.wallet.findUnique({
      where: { domain },
      include: { 
        transactions: { 
          orderBy: { timestamp: 'desc' },
          take: 10 
        } 
      }
    });
    return NextResponse.json(wallet);
  }

  const wallets = await prisma.wallet.findMany();
  return NextResponse.json(wallets);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { action, walletId, amount } = body;

  try {
    if (action === 'convert') {
      const result = await convertToStable(walletId, amount);
      return NextResponse.json({ success: true, received: result });
    }
    
    if (action === 'allowance') {
      // Admin only in real app
      await processWeeklyAllowance();
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
