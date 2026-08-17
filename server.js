import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import dotenv from "dotenv";
import Groq from "groq-sdk";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

dotenv.config({ override: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;
  const SECRET_KEY = process.env.JWT_SECRET || "deadstock-poc-secret";

  app.set("trust proxy", 1);
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.use(cookieParser());

  if (!process.env.GROQ_API_KEY) {
    console.warn("GROQ_API_KEY is missing from environment variables.");
  }
  const groqModel = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
  console.log(`Groq configured — model: ${groqModel}, API key: ${process.env.GROQ_API_KEY ? "loaded" : "missing"}`);
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "missing" });

  const callGroqPipeline = async (prompt) => {
    const maxAttempts = 3;
    let lastError;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await groq.chat.completions.create({
          model: groqModel,
          messages: [
            {
              role: "system",
              content: "Respond with valid JSON only. Match the requested schema exactly with no markdown or extra text.",
            },
            { role: "user", content: prompt },
          ],
          response_format: { type: "json_object" },
          temperature: 0.1,
          max_tokens: 1500,
        });

        const data = JSON.parse(response.choices[0].message.content);
        if (
          !data?.agent1?.reasoning ||
          !Array.isArray(data?.agent2?.strategy) ||
          data.agent2.strategy.length === 0 ||
          !data?.agent3 ||
          !data?.agent4?.narrative
        ) {
          throw new Error("Invalid pipeline response structure");
        }

        return data;
      } catch (error) {
        lastError = error;
        console.warn(`Groq pipeline attempt ${attempt}/${maxAttempts} failed:`, error.message || error);
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
        }
      }
    }

    throw lastError;
  };

  // --- Mock Database (Persisted in JSON for POC) ---
  const usersPath = path.join(__dirname, "src", "users.json");
  const cataloguePath = path.join(__dirname, "src", "catalogue.json");
  const benchmarksPath = path.join(__dirname, "src", "benchmarks.json");

  // Initialize users file if it doesn't exist
  if (!fs.existsSync(usersPath)) {
    fs.writeFileSync(usersPath, JSON.stringify([], null, 2));
  }

  const getUsers = () => JSON.parse(fs.readFileSync(usersPath, "utf-8"));
  const getCatalogue = () => JSON.parse(fs.readFileSync(cataloguePath, "utf-8")).products;
  const getBenchmarks = () => JSON.parse(fs.readFileSync(benchmarksPath, "utf-8")).benchmarks;

  // --- Auth Middleware ---
  const authenticateToken = (req, res, next) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
      if (err) return res.status(403).json({ message: "Forbidden" });
      req.user = decoded;
      next();
    });
  };

  // --- API Routes ---

  app.post("/api/register", async (req, res) => {
    const { email, password, name } = req.body;
    const users = getUsers();
    if (users.find(u => u.email === email)) return res.status(400).json({ message: "User exists" });
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = { email, password: hashedPassword, name };
    users.push(user);
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
    
    const token = jwt.sign({ email: user.email }, SECRET_KEY);
    res.cookie("token", token, { 
      httpOnly: true, 
      secure: true, 
      sameSite: "none",
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });
    res.json({ user: { email, name } });
  });

  app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    const users = getUsers();
    const user = users.find(u => u.email === email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    
    const token = jwt.sign({ email: user.email }, SECRET_KEY);
    res.cookie("token", token, { 
      httpOnly: true, 
      secure: true, 
      sameSite: "none",
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });
    res.json({ user: { email: user.email, name: user.name } });
  });

  app.post("/api/logout", (req, res) => {
    res.clearCookie("token", { 
      httpOnly: true, 
      secure: true, 
      sameSite: "none" 
    });
    res.json({ message: "Logged out" });
  });

  app.get("/api/me", authenticateToken, (req, res) => {
    const users = getUsers();
    const user = users.find(u => u.email === req.user.email);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user: { email: user.email, name: user.name } });
  });

  app.get("/api/catalogue", (req, res) => {
    res.json(getCatalogue());
  });

  app.post("/api/catalogue/add", (req, res) => {
    const newProduct = req.body;
    const catalogue = JSON.parse(fs.readFileSync(cataloguePath, "utf-8"));
    catalogue.products.push(newProduct);
    fs.writeFileSync(cataloguePath, JSON.stringify(catalogue, null, 2));
    res.json({ message: "Product ingested successfully", product: newProduct });
  });

  app.post("/api/analyse/:sku", async (req, res) => {
    const { sku } = req.params;
    const products = getCatalogue();
    const benchmarks = getBenchmarks();
    const product = products.find(p => p.sku === sku);

    if (!product) return res.status(404).json({ message: "Product not found" });
    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({ message: "Intelligence Terminal (Groq) is not configured. Please provide GROQ_API_KEY." });
    }

    const benchmark = benchmarks.find(b => b.category === product.category) || { week8: 80, seasonEnds: 12 };
    const daysRemaining = (benchmark.seasonEnds - product.weeks) * 7;
    const capitalLocked = product.units * product.cost;

    try {
      const fullPipelinePrompt = `
      You are the ReVogue AI Intelligence Engine. Act as 4 distinct specialized agents to process this high-risk fashion SKU:
      Product: ${product.product} (SKU: ${sku})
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
      2. [Agent 2: Recovery Strategist]: Distribute ${product.units} units across 4 channels: 
         - Flash Sale (40-50% units, discount Market Price by 20-30%)
         - Bundle (15-20% units, price 0, revenue 0)
         - B2B Liquidation (min 500 units, price near cost)
         - Donation (max 10% units, price 0, revenue 0)
      3. [Agent 3: Creative Agent]: Generate marketing copy (Instagram, WhatsApp, Email, SMS) for the Flash Sale.
      4. [Agent 4: ESG Reporter]: 2-sentence investor narrative on environmental impact (saved textile/CO2/diversion).

      Return ONLY a JSON object in this exact schema:
      {
        "agent1": { "reasoning": "string" },
        "agent2": { "strategy": [ {"channel": "string", "units": number, "price": number, "revenue": number} ] },
        "agent3": { "instagram": "string", "whatsapp": "string", "email_subject": "string", "sms": "string" },
        "agent4": { "narrative": "string" }
      }
      `;

      const data = await callGroqPipeline(fullPipelinePrompt);

      // Post-process math for Agent 4 to ensure consistency
      const rescuedUnits = data.agent2.strategy.reduce((acc, s) => acc + s.units, 0);
      const textileSaved = Math.round(rescuedUnits * 0.5); 
      const co2Avoided = Math.round(textileSaved * 3.0);
      const totalRevenue = data.agent2.strategy.reduce((acc, s) => acc + s.revenue, 0);
      const taxBenefit = Math.round((data.agent2.strategy.find(s => s.channel.toLowerCase().includes("donat"))?.units || 0) * product.cost * 0.3);

      res.json({
        agent1: { 
          riskScore: product.risk, 
          capitalLocked, 
          projectedLoss: Math.round(product.units * product.cost * 0.75), 
          reasoning: data.agent1.reasoning 
        },
        agent2: data.agent2,
        agent3: data.agent3,
        agent4: { 
          textileSaved, 
          co2Avoided, 
          rescuedUnits, 
          totalRevenue, 
          taxBenefit,
          narrative: data.agent4.narrative 
        }
      });

    } catch (error) {
      console.error("AI Pipeline Error:", error);
      const isModelNotFound =
        error.status === 404 ||
        error.message?.includes("model_not_found") ||
        error.message?.includes("does not exist");
      const isJsonValidateFailed =
        error.message?.includes("json_validate_failed") ||
        error.message?.includes("Invalid pipeline response structure");

      res.status(500).json({ 
        message: error.message?.includes("API key") 
          ? "Invalid Intelligence Key. Check Terminal Configuration."
          : isModelNotFound
          ? "Configured Groq model is unavailable or deprecated. Update GROQ_MODEL in .env (recommended: openai/gpt-oss-120b)."
          : isJsonValidateFailed
          ? "Groq could not produce valid pipeline JSON. Please retry the analysis."
          : "Protocol Timeout. Re-initializing Recovery Terminal..." 
      });
    }
  });


  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
