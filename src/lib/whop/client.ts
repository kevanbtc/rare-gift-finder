
const WHOP_API_URL = 'https://api.whop.com/api/v2';

export class WhopClient {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.WHOP_API_KEY || '';
    if (!this.apiKey) {
      console.warn('⚠️ WHOP_API_KEY is missing. Whop integration will fail.');
    }
  }

  private async request(endpoint: string, method: string = 'GET', body?: any) {
    try {
      const response = await fetch(`${WHOP_API_URL}${endpoint}`, {
        method,
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: body ? JSON.stringify(body) : undefined
      });

      if (!response.ok) {
        throw new Error(`Whop API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`❌ Whop Request Failed [${endpoint}]:`, error);
      return null;
    }
  }

  async validateLicense(licenseKey: string) {
    // https://dev.whop.com/reference/validate_license
    return this.request(`/memberships/${licenseKey}/validate`, 'POST');
  }

  async getProfile() {
    return this.request('/me');
  }

  async checkMembership(whopUserId: string): Promise<'FREE' | 'PRO' | 'ELITE'> {
    // In a real scenario, we'd query the user's memberships via Whop API
    // For now, we'll mock this based on the ID presence or a specific call
    // This is a placeholder for the actual logic:
    // const memberships = await this.request(`/users/${whopUserId}/memberships`);
    
    // Mock logic for demonstration
    if (!this.apiKey) return 'FREE';
    return 'PRO'; 
  }
}

export const whop = new WhopClient();
