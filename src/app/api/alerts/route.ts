import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, dealId, targetPrice } = body;

    if (!email || !dealId || !targetPrice) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // 1. Find or Create User
    let user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: email.split('@')[0], // Default name
          subscription: 'FREE'
        }
      });
    }

    // 2. Create Alert
    const alert = await prisma.alert.create({
      data: {
        userId: user.id,
        type: 'PRICE_DROP',
        target: dealId,
        threshold: parseFloat(targetPrice),
        active: true
      }
    });

    return NextResponse.json({ success: true, alert });

  } catch (error) {
    console.error('Error creating alert:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
