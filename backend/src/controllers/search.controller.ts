import { type Request, type Response } from "express";
import prisma from "../utils/prisma.js";
import { generateEmbedding } from "../utils/embeddings.js";
import { cosineSimilarity } from "../utils/similarity.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

const parseJSON = (str: string | null): any => {
  if (!str) return null;
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
};

// Initialize Gemini for Reranking
const API_KEY = process.env.GEMINI_API_KEY || "AIzaSyD1X6EOPxIDyaVvLvYPUVr82P5UsqfVq_Q";
const genAI = new GoogleGenerativeAI(API_KEY);
const rerankModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export const search = async (req: Request, res: Response) => {
  const query = req.query.q as string;

  if (!query) {
    return res.status(400).json({ error: "Missing query ?q=" });
  }

  try {
    // 1. Generate embedding for user query
    const queryEmbedding = await generateEmbedding(query);

    // 2. Fetch ALL blogs (we need to filter in memory for vector search, 
    // but we can also do a DB text search to ensure we get keyword matches)
    
    // 2a. Text Search Candidates (Prisma)
    const textCandidates = await prisma.blogPost.findMany({
      where: {
        OR: [
          { title: { contains: query } }, // Case-insensitive in SQLite usually
          { content: { contains: query } }
        ]
      }
    });

    // 2b. Vector Search Candidates (Fetch all with embeddings)
    const vectorCandidatesRaw = await prisma.blogPost.findMany({
      where: { embedding: { not: null } }
    });

    const vectorCandidates = vectorCandidatesRaw.map(b => ({
      ...b,
      embedding: parseJSON(b.embedding) as number[]
    }));

    // 3. Compute Vector Scores
    const scoredVectorCandidates = vectorCandidates.map((blog) => ({
      ...blog,
      score: cosineSimilarity(queryEmbedding, blog.embedding),
      source: 'vector'
    }));

    // 4. Merge Candidates
    // Create a map to deduplicate by ID
    const candidateMap = new Map<string, any>();

    // Add Text Candidates (Give them a base score boost)
    textCandidates.forEach(c => {
      candidateMap.set(c.id, { ...c, score: 0.6, source: 'text' }); // Base score for text match
    });

    // Add/Update with Vector Candidates
    scoredVectorCandidates.forEach(c => {
      if (candidateMap.has(c.id)) {
        // If already exists (from text search), boost the score
        const existing = candidateMap.get(c.id);
        candidateMap.set(c.id, { ...existing, score: Math.max(existing.score, c.score) + 0.2, source: 'hybrid' });
      } else {
        candidateMap.set(c.id, c);
      }
    });

    // Convert back to array and sort
    const allCandidates = Array.from(candidateMap.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 15); // Top 15 for Reranking

    if (allCandidates.length === 0) {
      return res.json({ query, results: [] });
    }

    // 5. AI Reranking using Gemini
    try {
      const prompt = `
        You are a strict search relevance evaluator.
        User Query: "${query}"
        
        Rank the following blog posts based on their relevance to the query.
        Assign a relevance score from 0 to 100.
        
        CRITICAL SCORING RULES:
        1. EXACT MATCH: If the query keywords appear in the Title and the topic is the same, score it 95-100.
        2. HIGH RELEVANCE: If the content is directly about the query topic, score it 80-94.
        3. LOW RELEVANCE: If the content only mentions the word in passing or is about a different topic (e.g. "Deep Sea" vs "Deep Learning"), score it < 20.
        4. IRRELEVANT: If the content is unrelated, score it 0.
        
        BE EXTREMELY STRICT. Do not be generous. Users want precise results.
        
        Candidates:
        ${allCandidates.map((c, i) => `
          ID: ${c.id}
          Title: ${c.title}
          Excerpt: ${c.excerpt || c.content.substring(0, 150)}...
        `).join('\n')}
        
        Return ONLY a valid JSON array of objects with "id" and "score" keys.
        Example: [{"id": "123", "score": 95}, {"id": "456", "score": 10}]
      `;

      const result = await rerankModel.generateContent(prompt);
      const responseText = result.response.text();
      
      // Clean and parse JSON
      const jsonString = responseText.replace(/```json\n?|\n?```/g, '').trim();
      const rankings = JSON.parse(jsonString) as { id: string, score: number }[];

      // Map scores back to candidates
      const rerankedResults = allCandidates.map(c => {
        const rank = rankings.find(r => r.id === c.id);
        return {
          ...c,
          score: rank ? rank.score / 100 : 0 // Default to 0 if AI doesn't rank it
        };
      });

      // Final Sort and Filter
      const finalResults = rerankedResults
        .filter(r => r.score >= 0.5) // Moderate threshold
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);

      res.json({
        query,
        results: finalResults
      });

    } catch (aiError) {
      console.error("Reranking failed, falling back to text/vector search:", aiError);
      // Fallback: Return results that have a decent score.
      // Text matches get 0.6 base score.
      const fallbackResults = allCandidates
        .filter(r => r.score >= 0.4) // Lower threshold to ensure results appear
        .slice(0, 10);
        
      res.json({
        query,
        results: fallbackResults
      });
    }

  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};