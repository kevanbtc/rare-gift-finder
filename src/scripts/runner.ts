import { huntEngine } from '../lib/hunt-engine/engine';
import { scheduler } from '../lib/agents/scheduler';
import { notificationManager } from '../lib/notifications/manager';
import { prisma } from '../lib/prisma';
import { getTreasuryBalance } from '../lib/payment/processor';

// Specialized Targets for Static Scanning
const STATIC_TARGETS = [
  'RTX 4090', 'RTX 4080', 'RX 7900 XTX', 'Gaming Laptop',
  'OLED Monitor', 'Dyson Airwrap', 'Espresso Machine', 'Smart Home',
  'Lego UCS', 'Retro Console', 'Limited Edition', 'Rare Collectible'
];

async function runSystem() {
  console.log('🚀 STARTING AGENTIC MCP SYSTEM');
  console.log('================================');
  
  // 1. Verify Treasury
  const balance = await getTreasuryBalance();
  if (balance) {
    console.log(`💰 TREASURY CONNECTED: ${balance.available[0].amount / 100} ${balance.available[0].currency.toUpperCase()} AVAILABLE`);
  } else {
    console.warn('⚠️ TREASURY DISCONNECTED - RUNNING IN SIMULATION MODE');
  }

  // 2. Start the AI Scheduler (The Brain)
  await scheduler.start();

  // 3. Start Static Maintenance Loop (The Backbone)
  console.log('🔄 Starting Static Maintenance Loop...');
  setInterval(() => {
    const target = STATIC_TARGETS[Math.floor(Math.random() * STATIC_TARGETS.length)];
    console.log(`[Maintenance] Adding static job for: ${target}`);
    huntEngine.addJob({
      id: `static-${Date.now()}`,
      query: target,
      sources: [],
      priority: 'low'
    });
  }, 5000); // Every 5 seconds add a static job

  // 4. Process User Alerts Periodically
  setInterval(async () => {
    try {
      await notificationManager.processAlerts();
    } catch (err) {
      console.error('⚠️ Error processing alerts:', err);
    }
  }, 60000); // Every minute

  console.log('✅ SYSTEM FULLY OPERATIONAL');
  console.log('   - AI Agents: ACTIVE');
  console.log('   - Scrapers: STANDBY');
  console.log('   - Broadcasting: ENABLED');
}

// Handle exit
process.on('SIGINT', async () => {
  console.log('\n🛑 Stopping System...');
  scheduler.stop();
  await prisma.$disconnect();
  process.exit(0);
});

// Start
runSystem().catch(console.error);
