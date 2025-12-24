import { NextResponse } from 'next/server';

const CF_API_URL = 'https://api.cloudflare.com/client/v4';

export async function getCloudflareStatus() {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) return null;

  try {
    const res = await fetch(`${CF_API_URL}/user/tokens/verify`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return await res.json();
  } catch (error) {
    console.error('Cloudflare API Error:', error);
    return null;
  }
}

export async function getDNSRecords(zoneId: string) {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) return [];

  try {
    const res = await fetch(`${CF_API_URL}/zones/${zoneId}/dns_records`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await res.json();
    return data.result || [];
  } catch (error) {
    return [];
  }
}
