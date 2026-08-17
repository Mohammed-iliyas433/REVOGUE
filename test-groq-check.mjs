import dotenv from "dotenv";
import Groq from "groq-sdk";
import fs from "fs";
import path from "path";

dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const catalogue = JSON.parse(
  fs.readFileSync(path.join("src", "catalogue.json"), "utf-8")
);
const product = catalogue.products[0];
const benchmarks = JSON.parse(
  fs.readFileSync(path.join("src", "benchmarks.json"), "utf-8")
).benchmarks;
const benchmark = benchmarks.find((b) => b.category === product.category) || {
  week8: 80,
  seasonEnds: 12,
};
const daysRemaining = (benchmark.seasonEnds - product.weeks) * 7;

const prompt = `
You are the ReVogue AI Intelligence Engine. Act as 4 distinct specialized agents to process this high-risk fashion SKU:
Product: ${product.product} (SKU: ${product.sku})
Category: ${product.category}
Units: ${product.units}
Cost Per Unit: ₹${product.cost}
MRP: ₹${product.mrp}
Current Market Price: ₹${product.marketPrice || product.mrp}
Current Sell-thru: ${product.sellThru}%
Benchmark for this Week: ${benchmark.week8}%
Weeks on Market: ${product.weeks}
Days until Season End: ${daysRemaining}

TASKS:
1. [Agent 1: Early Warning]: Provide a sharp, 1-sentence executive summary of why this SKU is at critical risk.
2. [Agent 2: Recovery Strategist]: Distribute ${product.units} units across 4 channels.
3. [Agent 3: Creative Agent]: Generate marketing copy (Instagram, WhatsApp, Email, SMS) for the Flash Sale.
4. [Agent 4: ESG Reporter]: 2-sentence investor narrative on environmental impact.

Return ONLY a JSON object in this exact schema:
{
  "agent1": { "reasoning": "string" },
  "agent2": { "strategy": [ {"channel": "string", "units": number, "price": number, "revenue": number} ] },
  "agent3": { "instagram": "string", "whatsapp": "string", "email_subject": "string", "sms": "string" },
  "agent4": { "narrative": "string" }
}
`;

const models = [
  process.env.GROQ_MODEL || "openai/gpt-oss-120b",
  "qwen/qwen3.6-27b",
];

for (const model of models) {
  try {
    const response = await groq.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.1,
      max_tokens: 1000,
    });
    const data = JSON.parse(response.choices[0].message.content);
    console.log(`\n${model}: SUCCESS`);
    console.log("agent1.reasoning:", data.agent1?.reasoning?.slice(0, 100));
    console.log("agent2 channels:", data.agent2?.strategy?.length);
  } catch (error) {
    console.log(`\n${model}: FAILED`);
    console.log(error.message?.slice(0, 200) || error);
  }
}
