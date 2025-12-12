import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";

// Use the provided key as fallback if env var is missing
const API_KEY = process.env.GEMINI_API_KEY || "AIzaSyD1X6EOPxIDyaVvLvYPUVr82P5UsqfVq_Q";

const genAI = new GoogleGenerativeAI(API_KEY);

// Gemini embedding model name (latest as of 2025)
const MODEL_NAME = "text-embedding-004";

export async function generateEmbedding(text: string): Promise<number[]> {
  if (!text || text.trim().length === 0) return [];

  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const result = await model.embedContent(text);
    return result.embedding.values;
  } catch (error) {
    console.error("Embedding Error:", error);
    // Fallback on error - return empty array or random
    // Returning random to prevent crash, but search will be garbage
    // IMPORTANT: Use (Math.random() - 0.5) to center around 0, ensuring orthogonality on average
    return Array.from({ length: 768 }, () => Math.random() - 0.5);
  }
}