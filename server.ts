import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in the environment secrets. Gemini features won't work correctly.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Ensure error handling for Gemini
async function checkApiKey(res: express.Response): Promise<boolean> {
  if (!apiKey) {
    res.status(500).json({
      error: "Gemini API Key is missing. Please add the GEMINI_API_KEY inside the 'Settings > Secrets' panel of the AI Studio UI to enable the smart hydration coach.",
    });
    return false;
  }
  return true;
}

// 1. Natural Language Input Parser API
app.post('/api/coach/parse-intake', async (req, res) => {
  try {
    const { text, localTime } = req.body;
    if (!text || typeof text !== 'string') {
      res.status(400).json({ error: 'Text input is required' });
      return;
    }

    if (!(await checkApiKey(res))) return;
    const ai = getAiClient();

    const prompt = `
      The user input is: "${text}"
      Current local time of the user: ${localTime || new Date().toISOString()}

      Your task:
      Parse the user input to find what types of drinks they consumed. Extract fluid intake quantities, Fluid Types, and write a human-like, encouraging text feedback confirming what they drank.
      
      Fluid Volume rules:
      - Convert typical glasses, cups, units into ml.
      - 1 standard cup/glass = 250ml
      - 1 small bottle = 330ml
      - 1 standard water bottle = 500ml
      - 1 large bottle = 750ml or 1000ml (use context)
      - 1 standard beverage can = 355ml
      - 1 pint of beer = 568ml (Imperial) or 473ml (US), standard is 500ml
      - 1 shot of liquor = 45ml
      - 1 mug/cup of coffee/tea = 250ml
      - If they only state "drank water" without a volume, default to 250ml.

      Fluid Type Rules:
      Choose exactly one of the following lowercase strings for 'type':
      - 'water': standard water, sparkling water
      - 'sports_drink': hydration drinks, Gatorade, Powerade, coconut water, electrolyte powder mix
      - 'milk': dairy milk, soy, oat, almond milk, protein shake
      - 'juice': fruit juices, orange juice, lemonade, apple juice
      - 'tea': herbal, black, green tea, iced tea
      - 'coffee': espresso, latte, cappuccino, black coffee
      - 'soda': cola, Sprite, sweet soda, energy drinks, Red Bull
      - 'alcohol': beer, wine, whiskey, cocktails

      If the text isn't about drinking, drinking liquids, or states something completely unrelated, return an empty "items" array and a feedback sentence asking them to mention fluid consumption.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              description: "Array of parsed beverages. Keep empty if nothing valid was drank.",
              items: {
                type: Type.OBJECT,
                properties: {
                  amount: { type: Type.INTEGER, description: "Calculated fluid volume in milliliters." },
                  type: { type: Type.STRING, description: "The core type category. Must be one of: water, sports_drink, milk, juice, tea, coffee, soda, alcohol" },
                  notes: { type: Type.STRING, description: "A simple, friendly description of the drink (e.g., 'Double Espresso Latte', 'Thirst-quenching Glass of water', 'Pint of cold Craft Beer')." }
                },
                required: ["amount", "type", "notes"]
              }
            },
            feedback: { type: Type.STRING, description: "An interactive coach-style response text in a supportive tone acknowledging these specific drinks and commenting on their hydration levels." }
          },
          required: ["items", "feedback"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    res.json(parsedData);
  } catch (err: any) {
    console.error("Error in parse-intake:", err);
    res.status(500).json({ error: err.message || 'Error parsing water entry with Gemini' });
  }
});

// 2. Hydration Coach Conversational Chat API
app.post('/api/coach/chat', async (req, res) => {
  try {
    const { history, profile, currentLogs, targetGoal, netLogged, totalLogged, personality } = req.body;

    if (!(await checkApiKey(res))) return;
    const ai = getAiClient();

    // Context preparation
    const systemPrompt = `
      You are "${personality.name}", behaving as a digital Hydration Coach.
      Your personality characteristics: "${personality.description}"
      Always answer in a "${personality.tonePrompt}" voice.
      The user is vinnuallison999@gmail.com.

      Here is the user's detailed profile and water tracking database metrics for TODAY:
      - Weight: ${profile.weight} kg
      - Age: ${profile.age} years old
      - Gender: ${profile.gender}
      - Daily Activity Level: ${profile.activityLevel}
      - Environment/Climate: ${profile.climate}
      - Target Intake Goal: ${targetGoal} ml
      - Total Consumed Fluids today: ${totalLogged} ml
      - Net Hydration state today (accounting for dehydrating liquids like coffee or alcohol): ${netLogged} ml

      Your goal is to be their hydration mentor.
      - If they ask for advice on water intake, guide them based on their physical profile.
      - If they have logged fluids today, review what they drank (e.g. coffee dehydrates slightly, water is stellar). Give warm, custom tips.
      - Answer questions about caffeine, sports recovery, skin health, cognitive performance, or kidney function related to fluid balance.
      - Do NOT write general code, do NOT output markdown tables. Keep your replies structured with clear, comfortable paragraphs, and perhaps a daily mini-milestone or dynamic water challenge bullet. Be supportive.
    `;

    // Map history to standard contents structure
    const mappedContents = (history || []).map((message: any) => ({
      role: message.role,
      parts: [{ text: message.text }]
    }));

    // If history is empty, add a default introductory content or use general chat
    if (mappedContents.length === 0) {
      mappedContents.push({
        role: 'user',
        parts: [{ text: 'Introduce yourself and comment on my current hydration stats' }]
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: mappedContents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.8,
      }
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Error in coach-chat:", err);
    res.status(500).json({ error: err.message || 'Error occurred during Coach chat generation' });
  }
});

// Serve frontend build / middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // In dev mode, mount Vite middleware to serve client SPA files
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production from dist output
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Hydration Coach Server] listening on http://0.0.0.0:${PORT} ready for action.`);
  });
}

startServer();
