export type AgentName = 'Konnor' | 'Kaci' | 'Yoda';

export interface AgentPermissions {
  canReadTruth: boolean;
  canExecuteTrades: boolean;
  canTriggerTEV: boolean;
  maxTransactionLimit: number;
}

export interface AgentTools {
  allowedDomains: string[];
  keywords: string[];
  searchEnabled: boolean;
  purchaseEnabled: boolean;
  analysisEnabled: boolean;
}

export interface AgentPersonality {
  style: string;
  voice: string;
  phrases: {
    lock: string[];
    logistics: string[];
    purchase: string[];
    idle: string[];
    error: string[];
  };
}

export interface AgentManifest {
  id: string;
  name: AgentName;
  role: string;
  color: string;
  description: string;
  permissions: AgentPermissions;
  tools: AgentTools;
  personality: AgentPersonality;
  systemPrompt: string; // The "Spine"
}
