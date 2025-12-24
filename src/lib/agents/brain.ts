import { AgentName } from './coordinator';
import { getAgentManifest } from './manifest';

export class AgentBrain {
  static speak(agent: AgentName, context: 'lock' | 'logistics' | 'purchase' | 'idle', metadata?: any): string {
    const manifest = getAgentManifest(agent);
    const options = manifest.personality.phrases[context];
    const baseMessage = options[Math.floor(Math.random() * options.length)];
    
    if (metadata?.savings) {
      return `${baseMessage} (Saved $${metadata.savings})`;
    }
    if (metadata?.provider) {
      return `${baseMessage} [Via ${metadata.provider}]`;
    }
    
    return baseMessage;
  }
  
  static getSystemPrompt(agent: AgentName): string {
    return getAgentManifest(agent).systemPrompt;
  }
}
