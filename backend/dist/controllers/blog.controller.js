import prisma from "../utils/prisma.js";
import { generateEmbedding } from "../utils/embeddings.js";
import { cosineSimilarity } from "../utils/similarity.js";
// Helper to parse/stringify because SQLite stores arrays/json as strings
// Helper to parse/stringify because SQLite stores arrays/json as strings
const parseJSON = (str) => {
    if (!str)
        return null;
    try {
        return JSON.parse(str);
    }
    catch (e) {
        return null;
    }
};
const stringifyJSON = (val) => JSON.stringify(val);
// GET /blogs/:id
export const getBlogById = async (req, res) => {
    try {
        const id = req.params.id;
        if (!id) {
            return res.status(400).json({ error: "id is required" });
        }
        const blogRaw = await prisma.blogPost.findUnique({
            where: { id },
        });
        if (!blogRaw) {
            return res.status(404).json({ error: "Blog not found" });
        }
        // Parse stored JSON strings
        const conceptIds = (parseJSON(blogRaw.conceptIds) || []);
        const relatedIds = (parseJSON(blogRaw.relatedIds) || []);
        const blog = {
            ...blogRaw,
            conceptIds,
            relatedIds,
            embedding: parseJSON(blogRaw.embedding)
        };
        // Fetch related concepts manually
        const conceptsRaw = await prisma.concept.findMany({
            where: { id: { in: conceptIds } },
        });
        // Parse concepts too
        const concepts = conceptsRaw.map(c => ({
            ...c,
            blogPostIds: (parseJSON(c.blogPostIds) || []),
            relatedIds: (parseJSON(c.relatedIds) || []),
            embedding: parseJSON(c.embedding)
        }));
        // Fetch related blogs manually
        const relatedBlogsRaw = await prisma.blogPost.findMany({
            where: { id: { in: relatedIds } },
        });
        const relatedBlogs = relatedBlogsRaw.map(b => ({
            ...b,
            conceptIds: (parseJSON(b.conceptIds) || []),
            relatedIds: (parseJSON(b.relatedIds) || []),
            embedding: parseJSON(b.embedding)
        }));
        return res.json({
            ...blog,
            concepts,
            related: relatedBlogs,
        });
    }
    catch (err) {
        console.error("getBlogById error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
};
export const createBlog = async (req, res) => {
    try {
        const { title, slug, content, excerpt } = req.body;
        if (!title || !content) {
            return res.status(400).json({ error: "title and content are required" });
        }
        // 1) Generate embedding for the blog
        const embedding = await generateEmbedding(`${title}\n\n${content}`);
        // ---------------------------------------------
        // PART A: Concept Auto-Tagging
        // ---------------------------------------------
        const existingConceptsRaw = await prisma.concept.findMany({
            where: { embedding: { not: null } }
        });
        const existingConcepts = existingConceptsRaw.map(c => ({
            ...c,
            embedding: parseJSON(c.embedding)
        }));
        const THRESHOLD = 0.50;
        const matchedConceptIds = [];
        for (const concept of existingConcepts) {
            const conceptVec = concept.embedding;
            if (!conceptVec || conceptVec.length !== embedding.length)
                continue;
            const score = cosineSimilarity(embedding, conceptVec);
            if (score >= THRESHOLD)
                matchedConceptIds.push(concept.id);
        }
        // If none match → create a new concept
        let finalConceptIds = matchedConceptIds;
        if (finalConceptIds.length === 0) {
            const newConcept = await prisma.concept.create({
                data: {
                    name: title,
                    slug: slug ? slug : title.toLowerCase().replace(/\s+/g, "-"),
                    embedding: stringifyJSON(embedding),
                    blogPostIds: stringifyJSON([]),
                    relatedIds: stringifyJSON([])
                }
            });
            finalConceptIds = [newConcept.id];
        }
        // ---------------------------------------------
        // PART B: Auto-Related Blog Linking
        // ---------------------------------------------
        const otherBlogsRaw = await prisma.blogPost.findMany({
            where: { embedding: { not: null } }
        });
        const otherBlogs = otherBlogsRaw.map(b => ({
            ...b,
            embedding: parseJSON(b.embedding)
        }));
        const similarities = [];
        for (const oldBlog of otherBlogs) {
            const oldVec = oldBlog.embedding;
            if (!oldVec || oldVec.length !== embedding.length)
                continue;
            const score = cosineSimilarity(embedding, oldVec);
            similarities.push({ id: oldBlog.id, score });
        }
        // Sort by similarity (high → low)
        similarities.sort((a, b) => b.score - a.score);
        // Pick top-N related blogs
        const RELATED_COUNT = 3;
        const relatedIds = similarities.slice(0, RELATED_COUNT).map(s => s.id);
        // ---------------------------------------------
        // PART C: Create blog entry
        // ---------------------------------------------
        const blogRaw = await prisma.blogPost.create({
            data: {
                title,
                slug: slug ? slug : title.toLowerCase().replace(/\s+/g, "-"),
                content,
                excerpt: excerpt ?? null,
                embedding: stringifyJSON(embedding),
                conceptIds: stringifyJSON(finalConceptIds),
                relatedIds: stringifyJSON(relatedIds)
            }
        });
        const blog = {
            ...blogRaw,
            conceptIds: finalConceptIds,
            relatedIds: relatedIds,
            embedding: embedding
        };
        // ---------------------------------------------
        // PART D: Update each related blog to include THIS new blog (bidirectional linking)
        // ---------------------------------------------
        for (const rid of relatedIds) {
            const existing = await prisma.blogPost.findUnique({ where: { id: rid } });
            if (existing) {
                const currentRelated = (parseJSON(existing.relatedIds) || []);
                if (!currentRelated.includes(blog.id)) {
                    currentRelated.push(blog.id);
                    await prisma.blogPost.update({
                        where: { id: rid },
                        data: { relatedIds: stringifyJSON(currentRelated) }
                    });
                }
            }
        }
        // ---------------------------------------------
        // PART E: Update concepts with this new blog ID
        // ---------------------------------------------
        for (const conceptId of finalConceptIds) {
            const existing = await prisma.concept.findUnique({ where: { id: conceptId } });
            if (existing) {
                const currentBlogs = (parseJSON(existing.blogPostIds) || []);
                if (!currentBlogs.includes(blog.id)) {
                    currentBlogs.push(blog.id);
                    await prisma.concept.update({
                        where: { id: conceptId },
                        data: { blogPostIds: stringifyJSON(currentBlogs) }
                    });
                }
            }
        }
        // Return expanded blog with manual relation fetching
        const conceptsRaw = await prisma.concept.findMany({
            where: { id: { in: blog.conceptIds } },
        });
        const concepts = conceptsRaw.map(c => ({
            ...c,
            embedding: parseJSON(c.embedding),
            blogPostIds: (parseJSON(c.blogPostIds) || []),
            relatedIds: (parseJSON(c.relatedIds) || [])
        }));
        const relatedBlogsRaw = await prisma.blogPost.findMany({
            where: { id: { in: blog.relatedIds } },
        });
        const relatedBlogs = relatedBlogsRaw.map(b => ({
            ...b,
            embedding: parseJSON(b.embedding),
            conceptIds: (parseJSON(b.conceptIds) || []),
            relatedIds: (parseJSON(b.relatedIds) || [])
        }));
        return res.status(201).json({
            ...blog,
            concepts,
            related: relatedBlogs,
        });
    }
    catch (err) {
        console.error("createBlog error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
};
//# sourceMappingURL=blog.controller.js.map