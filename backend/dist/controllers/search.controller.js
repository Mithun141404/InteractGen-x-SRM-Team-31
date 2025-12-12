import {} from "express";
import prisma from "../utils/prisma.js";
import { generateEmbedding } from "../utils/embeddings.js";
import { cosineSimilarity } from "../utils/similarity.js";
const parseJSON = (str) => {
    if (!str)
        return null;
    try {
        return JSON.parse(str);
    }
    catch {
        return null;
    }
};
export const search = async (req, res) => {
    const query = req.query.q;
    if (!query) {
        return res.status(400).json({ error: "Missing query ?q=" });
    }
    // 1. Generate embedding for user query
    const queryEmbedding = await generateEmbedding(query);
    // 2. Fetch blogs with embeddings
    const blogsRaw = await prisma.blogPost.findMany({
        where: { embedding: { not: null } }
    });
    const blogs = blogsRaw.map(b => ({
        ...b,
        embedding: parseJSON(b.embedding)
    }));
    // 3. Compute similarity for each blog
    const scored = blogs.map((blog) => ({
        ...blog,
        score: cosineSimilarity(queryEmbedding, blog.embedding)
    }));
    // 4. Sort by similarity (descending)
    scored.sort((a, b) => b.score - a.score);
    // 4b. Filter noise (Threshold)
    const results = scored
        .filter(r => r.score > 0.35)
        .slice(0, 10);
    // 5. Return top results
    res.json({
        query,
        results
    });
};
//# sourceMappingURL=search.controller.js.map