import { AgentName } from './types';
import { getAgentManifest } from './manifest';
import { createProofEvent } from '../proof';

export type EnforcementContext = {
  dealId?: string;
  amount?: number;
  targetResource?: string;
};

export class AgentEnforcer {
  /**
   * Validates if an agent can perform a specific action against the Truth Engine.
   * Logs the result to the immutable ledger (Proof).
   */
  static async validateAction(
    agent: AgentName,
    action: 'READ_TRUTH' | 'EXECUTE_TRADE' | 'TRIGGER_TEV',
    context: EnforcementContext = {}
  ): Promise<boolean> {
    const manifest = getAgentManifest(agent);
    let allowed = false;
    let denialReason = '';

    // 1. Check Permissions based on Manifest
    switch (action) {
      case 'READ_TRUTH':
        allowed = manifest.permissions.canReadTruth;
        if (!allowed) denialReason = 'Agent does not have READ_TRUTH permission';
        break;
      
      case 'EXECUTE_TRADE':
        if (!manifest.permissions.canExecuteTrades) {
          allowed = false;
          denialReason = 'Agent does not have EXECUTE_TRADE permission';
        } else if (context.amount && context.amount > manifest.permissions.maxTransactionLimit) {
          allowed = false;
          denialReason = `Transaction amount $${context.amount} exceeds limit $${manifest.permissions.maxTransactionLimit}`;
        } else {
          allowed = true;
        }
        break;

      case 'TRIGGER_TEV':
        allowed = manifest.permissions.canTriggerTEV;
        if (!allowed) denialReason = 'Agent does not have TRIGGER_TEV permission';
        break;
        
      default:
        allowed = false;
        denialReason = `Unknown action type: ${action}`;
    }

    // 2. Log to Proof Ledger (The "Authority Proof")
    if (allowed) {
      createProofEvent('AGENT_ACTION_PERMITTED', {
        agent: agent,
        action: action,
        manifestId: manifest.id,
        context: context,
        timestamp: new Date().toISOString()
      });
    } else {
      createProofEvent('AGENT_ACTION_DENIED', {
        agent: agent,
        action: action,
        manifestId: manifest.id,
        reason: denialReason,
        context: context,
        timestamp: new Date().toISOString()
      });
      console.warn(`[Enforcement] Blocked ${agent} from ${action}: ${denialReason}`);
    }

    return allowed;
  }

  /**
   * Specific helper for TEV triggers
   */
  static async canTriggerTEV(agent: AgentName): Promise<boolean> {
    return this.validateAction(agent, 'TRIGGER_TEV');
  }

  /**
   * Specific helper for Trades
   */
  static async canTrade(agent: AgentName, amount: number, dealId: string): Promise<boolean> {
    return this.validateAction(agent, 'EXECUTE_TRADE', { amount, dealId });
  }
}
