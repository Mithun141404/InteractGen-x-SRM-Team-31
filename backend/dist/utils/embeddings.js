import dotenv from "dotenv";
dotenv.config();
import { GoogleGenerativeAI } from "@google/generative-ai";
const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;
// Gemini embedding model name (latest as of 2025)
const MODEL_NAME = "text-embedding-004";
export async function generateEmbedding(text) {
    if (!text || text.trim().length === 0)
        return [];
    // Fallback: If no API key, return a random "mock" embedding 
    // so the app still works (UI demo mode)
    if (!genAI) {
        console.warn("⚠️ No GEMINI_API_KEY found. Using mock embedding.");
        // Return a 768-dimensional random vector (standard size)
        return Array.from({ length: 768 }, () => Math.random());
    }
    try {
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });
        const result = await model.embedContent(text);
        return result.embedding.values;
    }
    catch (error) {
        console.error("Embedding Error:", error);
        // Fallback on error too
        return Array.from({ length: 768 }, () => Math.random());
    }
}
//# sourceMappingURL=embeddings.js.map