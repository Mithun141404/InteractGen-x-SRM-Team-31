import prisma from "../utils/prisma.js";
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
export const findAllConcepts = async () => {
    const raw = await prisma.concept.findMany();
    return raw.map(c => ({
        ...c,
        embedding: parseJSON(c.embedding),
        blogPostIds: (parseJSON(c.blogPostIds) || []),
        relatedIds: (parseJSON(c.relatedIds) || [])
    }));
};
export const findConceptDetails = async (id) => {
    const conceptRaw = await prisma.concept.findUnique({ where: { id } });
    if (!conceptRaw)
        return null;
    const concept = {
        ...conceptRaw,
        embedding: parseJSON(conceptRaw.embedding),
        blogPostIds: (parseJSON(conceptRaw.blogPostIds) || []),
        relatedIds: (parseJSON(conceptRaw.relatedIds) || [])
    };
    const blogPostsRaw = await prisma.blogPost.findMany({
        where: { id: { in: concept.blogPostIds } }
    });
    const blogPosts = blogPostsRaw.map(b => ({
        ...b,
        embedding: parseJSON(b.embedding),
        conceptIds: (parseJSON(b.conceptIds) || []),
        relatedIds: (parseJSON(b.relatedIds) || [])
    }));
    const relatedConceptsRaw = await prisma.concept.findMany({
        where: { id: { in: concept.relatedIds } }
    });
    const relatedConcepts = relatedConceptsRaw.map(c => ({
        ...c,
        embedding: parseJSON(c.embedding),
        blogPostIds: (parseJSON(c.blogPostIds) || []),
        relatedIds: (parseJSON(c.relatedIds) || [])
    }));
    return {
        ...concept,
        blogs: blogPosts,
        related: relatedConcepts
    };
};
//# sourceMappingURL=concept.service.js.map