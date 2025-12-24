import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  // For demo purposes, if no userId is provided, fetch all certificates
  const whereClause = userId ? { userId } : {};

  try {
    const certificates = await prisma.certificate.findMany({
      where: whereClause,
      include: {
        deal: {
          select: {
            title: true,
            store: true,
            price: true,
            discountAmount: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(certificates);
  } catch (error) {
    console.error('Failed to fetch certificates:', error);
    return NextResponse.json({ error: 'Failed to fetch certificates' }, { status: 500 });
  }
}
