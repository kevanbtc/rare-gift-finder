import { prisma } from '../prisma';
import { AGENTS } from './manifest';
import { AgentName } from './types';

export type { AgentName };

// Agent Configuration for "Boiler Room" Logic
export const AGENT_CONFIG = {
  Konnor: {
    role: AGENTS.Konnor.role,
    domains: AGENTS.Konnor.tools.allowedDomains,
    keywords: AGENTS.Konnor.tools.keywords,
    color: AGENTS.Konnor.color
  },
  Kaci: {
    role: AGENTS.Kaci.role,
    domains: AGENTS.Kaci.tools.allowedDomains,
    keywords: AGENTS.Kaci.tools.keywords,
    color: AGENTS.Kaci.color
  },
  Yoda: {
    role: AGENTS.Yoda.role,
    domains: AGENTS.Yoda.tools.allowedDomains,
    keywords: AGENTS.Yoda.tools.keywords,
    color: AGENTS.Yoda.color
  }
};

export interface AgentAction {
  agent: AgentName;
  action: string;
  dealId?: string;
  details?: any;
  timestamp: Date;
}

import { AgentEnforcer } from './enforcement';

export class AgentCoordinator {
  private static instance: AgentCoordinator;
  private actionLog: AgentAction[] = [];

  private constructor() {}

  static getInstance(): AgentCoordinator {
    if (!AgentCoordinator.instance) {
      AgentCoordinator.instance = new AgentCoordinator();
    }
    return AgentCoordinator.instance;
  }

  async lockDeal(dealId: string, agent: AgentName): Promise<boolean> {
    try {
      const deal = await prisma.deal.findUnique({ where: { id: dealId } });
      
      if (!deal) return false;

      // ENFORCEMENT: Check if agent has permission to trade this amount
      // We treat 'locking' as a commitment to trade, so we enforce limits here.
      const canTrade = await AgentEnforcer.canTrade(agent, deal.price, dealId);
      if (!canTrade) {
        console.warn(`[Coordinator] Agent ${agent} denied lock on deal ${dealId} due to policy.`);
        return false;
      }
      
      if (deal.lockedBy && deal.lockedBy !== agent) {
        return false; // Already locked by someone else
      }

      await prisma.deal.update({
        where: { id: dealId },
        data: {
          lockedBy: agent,
          lockedAt: new Date(),
          status: 'LOCKED'
        }
      });

      this.logAction({
        agent,
        action: 'LOCKED_DEAL',
        dealId,
        details: { title: deal.title },
        timestamp: new Date()
      });

      return true;
    } catch (error) {
      console.error('Lock failed:', error);
      return false;
    }
  }

  /**
   * Attempts to trigger a TEV recalculation for a specific deal.
   * Enforced by Agent Manifest.
   */
  async triggerTEVRecalculation(dealId: string, agent: AgentName): Promise<boolean> {
    // ENFORCEMENT: Check if agent can trigger TEV
    const canTrigger = await AgentEnforcer.canTriggerTEV(agent);
    if (!canTrigger) {
      console.warn(`[Coordinator] Agent ${agent} denied TEV trigger on deal ${dealId}.`);
      return false;
    }

    // In a real system, this would call the TEV engine to re-run logic
    // For now, we just log it as a success since the gate passed
    this.logAction({
      agent,
      action: 'TRIGGERED_TEV',
      dealId,
      timestamp: new Date()
    });
    
    return true;
  }

  async updateStatus(dealId: string, status: string, details?: any) {
    await prisma.deal.update({
      where: { id: dealId },
      data: { status }
    });
  }

  async logAction(action: AgentAction) {
    // Persist to DB for UI visibility
    try {
      await prisma.agentLog.create({
        data: {
          agent: action.agent,
          action: action.action,
          dealId: action.dealId,
          details: action.details ? JSON.stringify(action.details) : undefined,
          timestamp: action.timestamp
        }
      });
    } catch (e) {
      console.error('Failed to persist log:', e);
    }

    this.actionLog.unshift(action);
    // Keep log size manageable
    if (this.actionLog.length > 100) this.actionLog.pop();
    
    // Broadcast to console for now (could be websocket later)
    console.log(`🤖 [${action.agent}] ${action.action}: ${JSON.stringify(action.details || '')}`);
  }

  getRecentActions(): AgentAction[] {
    return this.actionLog;
  }
}

export const coordinator = AgentCoordinator.getInstance();
