import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { calculateDealIntelligence } from '../../../../lib/intelligence/scoring';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const deal = await prisma.deal.findUnique({
    where: { id },
    include: {
      priceHistory: {
        orderBy: { timestamp: 'asc' }
      }
    }
  });

  if (!deal) {
    return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
  }

  const intelligence = calculateDealIntelligence(deal);

  return NextResponse.json({
    ...deal,
    intelligence,
    priceHistory: deal.priceHistory
  });
}
