import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateDealSummary(title: string, price: number, category: string): Promise<string> {
  try {
    const prompt = `
    You are an expert deal hunter for an exclusive club.
    Analyze this deal:
    Product: "${title}"
    Price: $${price}
    Category: ${category}

    Write a single, punchy, high-hype sentence explaining why this is a "must-buy" right now. 
    Focus on value, rarity, or utility. 
    Do not use exclamation marks excessively. 
    Make it sound like insider alpha.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are a sophisticated shopping intelligence agent." },
        { role: "user", content: prompt }
      ],
      max_tokens: 60,
      temperature: 0.8,
    });

    return response.choices[0].message.content?.trim() || 'High value target detected. Recommended acquisition.';
  } catch (error) {
    console.error('⚠️ OpenAI Generation failed:', error);
    return 'High value target detected. Recommended acquisition.';
  }
}

export async function analyzeDealDeeply(title: string, price: number, description: string) {
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                { role: "system", content: "You are a pricing algorithm. Return JSON only." },
                { role: "user", content: `Analyze: ${title} at $${price}. Desc: ${description}. Return JSON with fields: { "hype_score": 1-100, "resale_potential": "Low/Med/High", "verdict": "string" }` }
            ],
            response_format: { type: "json_object" }
        });
        return JSON.parse(response.choices[0].message.content || "{}");
    } catch (e) {
        return null;
    }
}
