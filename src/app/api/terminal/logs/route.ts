import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const logs = await prisma.agentLog.findMany({
      take: 50,
      orderBy: {
        timestamp: 'desc',
      },
    });

    // Transform logs to match the frontend expectation if needed
    // The frontend expects: { id, agent, action, details, timestamp }
    // The DB has: { id, agent, action, details (string), timestamp }
    
    const formattedLogs = logs.map(log => ({
      ...log,
      details: log.details ? JSON.parse(log.details) : null,
    }));

    return NextResponse.json(formattedLogs);
  } catch (error) {
    console.error('Failed to fetch agent logs:', error);
    return NextResponse.json({ error: 'Failed to fetch logs' }, { status: 500 });
  }
}
