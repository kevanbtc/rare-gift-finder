import { NextResponse } from 'next/server';
import { getVerifiedDeals } from '../../../inventory/manager';
import { prisma } from '../../../lib/prisma';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tag = searchParams.get('tag') as 'konnor' | 'kaci' | 'yoda' | undefined;
  const mode = searchParams.get('mode');

  if (mode === 'live') {
    // Fetch latest high-signal deals for the live feed
    const deals = await prisma.deal.findMany({
      where: {
        confidenceScore: { gt: 60 }, // Only good stuff
        inStock: true
      },
      orderBy: {
        foundAt: 'desc'
      },
      take: 20
    });

    return NextResponse.json({
      system: 'Hunt Engine Live Feed',
      timestamp: new Date().toISOString(),
      count: deals.length,
      deals: deals
    });
  }

  const deals = await getVerifiedDeals(tag);

  return NextResponse.json({
    system: 'Konnor Intelligence System',
    timestamp: new Date().toISOString(),
    count: deals.length,
    deals: deals
  });
}
