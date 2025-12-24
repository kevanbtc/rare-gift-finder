import dns from 'dns';
import { promisify } from 'util';

const resolveCname = promisify(dns.resolveCname);
const resolve4 = promisify(dns.resolve4);

const DOMAIN = 'konnor.xxxiii.io';

async function verifyDNS() {
  console.log(`🔍 Verifying DNS for ${DOMAIN}...\n`);

  try {
    // 1. Check if it resolves to an IP (A Record / CNAME flattening)
    console.log('Step 1: Checking IP Resolution...');
    const ips = await resolve4(DOMAIN);
    console.log(`✅ SUCCESS: Resolved to ${ips.join(', ')}`);
    console.log('   (These should be Cloudflare IPs: 104.21.x.x or 172.67.x.x)\n');

    // 2. Check if it's a CNAME (Optional, Cloudflare often flattens this)
    // console.log('Step 2: Checking CNAME Record...');
    // try {
    //   const cnames = await resolveCname(DOMAIN);
    //   console.log(`ℹ️  CNAME: ${cnames.join(', ')}`);
    // } catch (e) {
    //   console.log('ℹ️  No direct CNAME visible (Normal if Proxied)\n');
    // }

    console.log('🎉 DNS is propagating! You can now access the agent.');
    console.log(`   URL: https://${DOMAIN}`);

  } catch (error: any) {
    if (error.code === 'ENOTFOUND') {
      console.log('❌ FAILURE: Domain not found (ERR_NAME_NOT_RESOLVED).');
      console.log('   Action: Please complete the steps in CLOUDFLARE_DNS_SETUP.md');
    } else {
      console.log(`❌ ERROR: ${error.message}`);
    }
    process.exit(1);
  }
}

verifyDNS();
