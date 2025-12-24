import { PrismaClient } from '@prisma/client';
import 'dotenv/config';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Clear existing data
  await prisma.deal.deleteMany();
  await prisma.huntRequest.deleteMany();
  await prisma.proofEvent.deleteMany();

  // 1. Seed "Hero" Items (Konnor, Kaci, Yoda)
  const heroDeals = [
    {
      title: 'AMD Ryzen 5 7600X3D 6-Core AM5 Processor',
      price: 299.00,
      originalPrice: 449.00,
      store: 'Micro Center',
      location: 'In-Store Only',
      inStock: true,
      url: 'https://www.microcenter.com/product/684335/amd-ryzen-5-7600x3d-am5-box-processor',
      category: 'component',
      confidenceScore: 98,
      tags: 'konnor,system',
      verificationStatus: 'verified-in-store',
      tevScore: 92,
      trustScore: 0.95,
      availabilityScore: 0.8,
      fakeSaleScore: 0.1,
      monetizationValue: 15.00,
    },
    {
      title: 'Apple AirPods Pro 2 (USB-C)',
      price: 169.99,
      originalPrice: 249.00,
      store: 'Costco',
      location: 'Online & In-Store',
      inStock: true,
      url: 'https://www.costco.com/apple-airpods-pro-2nd-generation-with-magsafe-case-usb-c.product.4000225968.html',
      category: 'audio',
      confidenceScore: 95,
      tags: 'kaci,audio',
      verificationStatus: 'high-confidence',
      tevScore: 88,
      trustScore: 0.98,
      availabilityScore: 0.9,
      fakeSaleScore: 0.05,
      monetizationValue: 8.00,
    },
    {
      title: 'Tesla Model Y Long Range AWD',
      price: 31490.00,
      originalPrice: 44990.00,
      store: 'Tesla Inventory',
      location: 'Regional',
      inStock: true,
      url: 'https://www.tesla.com/inventory/new/my',
      category: 'automotive',
      confidenceScore: 90,
      tags: 'yoda,automotive',
      verificationStatus: 'likely-stock',
      tevScore: 85,
      trustScore: 0.90,
      availabilityScore: 0.6,
      fakeSaleScore: 0.0,
      monetizationValue: 100.00,
    }
  ];

  for (const deal of heroDeals) {
    await prisma.deal.create({
      data: deal,
    });
  }

  console.log(`Seeded ${heroDeals.length} hero deals.`);

  // 2. Generate 100 Simulated Verified Deals
  const categories = ['component', 'peripheral', 'audio', 'home-goods', 'fashion', 'mobile'];
  const stores = ['Best Buy', 'Target', 'Walmart', 'Amazon', 'Newegg', 'B&H'];
  const statuses = ['verified-in-store', 'high-confidence', 'likely-stock'];

  const generatedDeals = Array.from({ length: 100 }).map((_, i) => {
    const price = Math.floor(Math.random() * 500) + 20;
    const discount = Math.floor(Math.random() * 0.4 * price);
    const originalPrice = price + discount;
    
    return {
      title: `Simulated Deal Item #${i + 1} - ${categories[i % categories.length]}`,
      price: parseFloat(price.toFixed(2)),
      originalPrice: parseFloat(originalPrice.toFixed(2)),
      store: stores[i % stores.length],
      location: Math.random() > 0.5 ? 'Online' : 'In-Store',
      inStock: true,
      url: `https://example.com/deal/${i}`,
      category: categories[i % categories.length],
      confidenceScore: Math.floor(Math.random() * 20) + 80, // 80-100
      tags: `generated,${categories[i % categories.length]}`,
      verificationStatus: statuses[i % statuses.length],
      tevScore: Math.floor(Math.random() * 30) + 70,
      trustScore: parseFloat((Math.random() * 0.2 + 0.8).toFixed(2)),
      availabilityScore: parseFloat((Math.random() * 0.5 + 0.5).toFixed(2)),
      fakeSaleScore: parseFloat((Math.random() * 0.1).toFixed(2)),
      monetizationValue: parseFloat((Math.random() * 5).toFixed(2)),
    };
  });

  for (const deal of generatedDeals) {
    await prisma.deal.create({
      data: deal,
    });
  }

  console.log(`Seeded 100 generated deals.`);

  // Seed Wallets
  const wallets = [
    { owner: 'Konnor', domain: '.konnor', address: '0x71C...Konnor' },
    { owner: 'Kaci', domain: '.kaci', address: '0x82D...Kaci' },
    { owner: 'Yoda', domain: '.yoda', address: '0x93E...Yoda' },
  ];

  for (const w of wallets) {
    const exists = await prisma.wallet.findUnique({ where: { domain: w.domain } });
    if (!exists) {
      await prisma.wallet.create({
        data: {
          owner: w.owner,
          domain: w.domain,
          address: w.address,
          balanceNative: 1000, // Initial airdrop
          balanceStable: 500,
          balanceFiat: 0,
        }
      });
      console.log(`Created wallet for ${w.owner}`);
    }
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
