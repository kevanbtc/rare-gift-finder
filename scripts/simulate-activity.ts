import { PrismaClient } from '@prisma/client';
import { AgentCoordinator } from '../src/lib/agents/coordinator';

const prisma = new PrismaClient();
const coordinator = AgentCoordinator.getInstance();

async function main() {
  console.log('Starting simulation...');

  const agents = ['Konnor', 'Kaci', 'Yoda'] as const;
  const actions = [
    'Scanning Newegg for RTX 4090...',
    'Checking BestBuy API...',
    'Analyzing eBay sold listings...',
    'Verifying stock at Microcenter...',
    'Calculating arbitrage opportunity...',
    'Monitoring price trends...',
    'Filtering out scalper listings...'
  ];

  // Run for 60 seconds
  const endTime = Date.now() + 60000;

  while (Date.now() < endTime) {
    const agent = agents[Math.floor(Math.random() * agents.length)];
    const action = actions[Math.floor(Math.random() * actions.length)];

    await coordinator.logAction({
      agent,
      action,
      timestamp: new Date()
    });

    console.log(`[${agent}] ${action}`);

    // Randomly "find" a deal
    if (Math.random() > 0.8) {
      await coordinator.logAction({
        agent,
        action: 'POTENTIAL_DEAL_FOUND',
        details: { title: 'Test Deal ' + Math.floor(Math.random() * 1000), price: Math.floor(Math.random() * 500) },
        timestamp: new Date()
      });
      console.log(`[${agent}] !!! DEAL FOUND !!!`);
    }

    // Wait random time between 500ms and 2000ms
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1500));
  }

  console.log('Simulation complete.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
