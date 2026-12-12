import express from "express";
import http from "http";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  app.use(express.json());

  // API endpoint for Gemini movie recommendations
  app.post("/api/movies/recommend", async (req, res) => {
    try {
      const { prompt, genre } = req.body;
      const fullPrompt = prompt || `Give me 5 incredible movie recommendations for genre: ${genre || 'All'}. Return them in JSON format as an array of objects with keys: title, year, genre, director, rating, description, streamingPlatform, matchReason.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: fullPrompt,
        config: {
          systemInstruction: "You are an expert film critic and streaming guide. Provide accurate, compelling movie recommendations with rich descriptions and streaming platforms. Always return valid JSON when requested.",
          responseMimeType: "application/json",
          responseSchema: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                title: { type: "STRING" },
                year: { type: "NUMBER" },
                genre: { type: "STRING" },
                director: { type: "STRING" },
                rating: { type: "NUMBER" },
                description: { type: "STRING" },
                streamingPlatform: { type: "STRING" },
                matchReason: { type: "STRING" }
              }
            }
          }
        }
      });

      const jsonText = response.text || "[]";
      const recommendations = JSON.parse(jsonText);
      res.json({ recommendations });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(500).json({ error: error.message || "Failed to generate recommendations" });
    }
  });

  const httpServer = http.createServer(app);

  // Vite middleware in dev, static files in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === "true" ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }

  const port = Number(process.env.PORT || 3000);
  httpServer.listen(port, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
