
import { generateDealSummary, analyzeDealDeeply } from './src/lib/intelligence/ai';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
    console.log("Testing OpenAI Integration...");
    const summary = await generateDealSummary("Sony WH-1000XM5 Wireless Noise Canceling Headphones", 248.00, "Electronics");
    console.log("\n--- Summary ---");
    console.log(summary);

    console.log("\n--- Deep Analysis ---");
    const analysis = await analyzeDealDeeply("Sony WH-1000XM5", 248.00, "Industry leading noise cancellation, 30 hour battery life.");
    console.log(JSON.stringify(analysis, null, 2));
}

test();
