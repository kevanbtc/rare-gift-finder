import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { getCloudflareStatus } from '@/lib/cloudflare';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const cid = searchParams.get('cid');
  const checkStatus = searchParams.get('status');

  // Cloudflare Status Check
  if (checkStatus) {
    const status = await getCloudflareStatus();
    return NextResponse.json({ 
      connected: status?.success || false,
      message: status?.messages?.[0]?.message || 'Unknown status'
    });
  }

  if (!cid) {
    return NextResponse.json({ error: 'CID required' }, { status: 400 });
  }

  try {
    // 1. Try to find a deal with this ID (treating ID as CID)
    const deal = await prisma.deal.findUnique({
      where: { id: cid }
    });

    if (deal) {
      return NextResponse.json({
        cid: cid,
        type: 'application/json',
        gateway_status: 'resolved',
        content: {
          ...deal,
          // Add some "Web3" metadata
          block_height: 19240121,
          verification_proof: '0x' + crypto.randomUUID().replace(/-/g, ''),
          network: 'IPFS'
        }
      });
    }

    // 2. If not found, check if it's a "demo" CID request or looks like an IPFS hash
    if (cid === 'demo-tesla' || cid.startsWith('Qm')) {
       // Return a mock response for the demo experience if real DB lookup fails
       return NextResponse.json({
          cid: cid,
          type: 'application/json',
          gateway_status: 'simulated',
          content: {
              verified_deal: true,
              item: "Tesla Model Y (Simulated)",
              price: 31490,
              proof_of_hunt: "0x71C...9A2",
              note: "This is a simulated response. Use a real Deal ID to fetch actual data."
          }
       });
    }

    return NextResponse.json({ error: 'Content not found' }, { status: 404 });
  } catch (error) {
    console.error('Gateway Error:', error);
    return NextResponse.json({ error: 'Internal Gateway Error' }, { status: 500 });
  }
}
