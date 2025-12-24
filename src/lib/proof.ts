import crypto from 'crypto';

export interface ProofEvent {
  id: string;
  type: 'MINT_TOKEN' | 'PAYMENT_RECEIVED' | 'DEAL_VERIFIED' | 'AGENT_ACTION_PERMITTED' | 'AGENT_ACTION_DENIED';
  data: any;
  timestamp: string;
  previousHash: string;
  hash: string;
}

// Simple in-memory ledger for demo purposes
// In production, this would write to a file or DB
let ledger: ProofEvent[] = [];

export function createProofEvent(type: ProofEvent['type'], data: any): ProofEvent {
  const previousBlock = ledger[ledger.length - 1];
  const previousHash = previousBlock ? previousBlock.hash : 'GENESIS_HASH_0000000000000000';
  
  const timestamp = new Date().toISOString();
  const id = crypto.randomUUID();
  
  const payload = JSON.stringify({ id, type, data, timestamp, previousHash });
  const hash = crypto.createHash('sha256').update(payload).digest('hex');
  
  const event: ProofEvent = {
    id,
    type,
    data,
    timestamp,
    previousHash,
    hash
  };
  
  ledger.push(event);
  return event;
}

export function getLedger() {
  return ledger;
}

export function getLatestHash() {
  return ledger.length > 0 ? ledger[ledger.length - 1].hash : 'GENESIS';
}
