import { AgentEnforcer } from '../lib/agents/enforcement';
import { getLedger } from '../lib/proof';
import { AgentName } from '../lib/agents/types';

async function runTests() {
  console.log('🧪 Starting Enforcement Policy Tests...\n');
  
  let passed = 0;
  let failed = 0;

  async function assert(
    name: string, 
    action: () => Promise<boolean>, 
    expected: boolean, 
    checkLedgerType?: 'AGENT_ACTION_PERMITTED' | 'AGENT_ACTION_DENIED'
  ) {
    process.stdout.write(`Running: ${name}... `);
    try {
      const result = await action();
      if (result === expected) {
        // Check ledger if required
        if (checkLedgerType) {
          const ledger = getLedger();
          const lastEvent = ledger[ledger.length - 1];
          if (lastEvent && lastEvent.type === checkLedgerType) {
            console.log('✅ PASS');
            passed++;
            return;
          } else {
            console.log(`❌ FAIL (Ledger mismatch. Expected ${checkLedgerType}, got ${lastEvent?.type})`);
            failed++;
            return;
          }
        }
        console.log('✅ PASS');
        passed++;
      } else {
        console.log(`❌ FAIL (Expected ${expected}, got ${result})`);
        failed++;
      }
    } catch (e) {
      console.log(`❌ ERROR: ${e}`);
      failed++;
    }
  }

  // --- Test Suite ---

  // 1. Konnor: Trade Limits
  await assert(
    'Konnor Trade $4,000 (Under Limit)',
    () => AgentEnforcer.canTrade('Konnor', 4000, 'test-deal-1'),
    true,
    'AGENT_ACTION_PERMITTED'
  );

  await assert(
    'Konnor Trade $6,000 (Over Limit)',
    () => AgentEnforcer.canTrade('Konnor', 6000, 'test-deal-2'),
    false,
    'AGENT_ACTION_DENIED'
  );

  // 2. Kaci: TEV Trigger (Not Allowed)
  await assert(
    'Kaci Trigger TEV (Forbidden)',
    () => AgentEnforcer.canTriggerTEV('Kaci'),
    false,
    'AGENT_ACTION_DENIED'
  );

  // 3. Yoda: TEV Trigger (Allowed)
  await assert(
    'Yoda Trigger TEV (Allowed)',
    () => AgentEnforcer.canTriggerTEV('Yoda'),
    true,
    'AGENT_ACTION_PERMITTED'
  );

  // 4. Yoda: High Value Trade
  await assert(
    'Yoda Trade $9,000 (Under Limit)',
    () => AgentEnforcer.canTrade('Yoda', 9000, 'test-deal-3'),
    true,
    'AGENT_ACTION_PERMITTED'
  );

  // 5. Kaci: Small Trade
  await assert(
    'Kaci Trade $100 (Under Limit)',
    () => AgentEnforcer.canTrade('Kaci', 100, 'test-deal-4'),
    true,
    'AGENT_ACTION_PERMITTED'
  );

  // 6. Kaci: Trade Over Limit
  await assert(
    'Kaci Trade $2,500 (Over Limit)',
    () => AgentEnforcer.canTrade('Kaci', 2500, 'test-deal-5'),
    false,
    'AGENT_ACTION_DENIED'
  );

  console.log('\n----------------------------------------');
  console.log(`Test Summary: ${passed} Passed, ${failed} Failed`);
  console.log('----------------------------------------');
  
  if (failed > 0) process.exit(1);
}

runTests();
