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
export const findBlogDetails = async (id) => {
    const blogRaw = await prisma.blogPost.findUnique({ where: { id } });
    if (!blogRaw)
        return null;
    const blog = {
        ...blogRaw,
        conceptIds: (parseJSON(blogRaw.conceptIds) || []),
        relatedIds: (parseJSON(blogRaw.relatedIds) || []),
        embedding: parseJSON(blogRaw.embedding)
    };
    const relatedBlogsRaw = await prisma.blogPost.findMany({
        where: { id: { in: blog.relatedIds } }
    });
    const relatedBlogs = relatedBlogsRaw.map(b => ({
        ...b,
        embedding: parseJSON(b.embedding),
        conceptIds: (parseJSON(b.conceptIds) || []),
        relatedIds: (parseJSON(b.relatedIds) || [])
    }));
    const conceptsRaw = await prisma.concept.findMany({
        where: { id: { in: blog.conceptIds } }
    });
    const concepts = conceptsRaw.map(c => ({
        ...c,
        embedding: parseJSON(c.embedding),
        blogPostIds: (parseJSON(c.blogPostIds) || []),
        relatedIds: (parseJSON(c.relatedIds) || [])
    }));
    return {
        ...blog,
        concepts,
        related: relatedBlogs
    };
};
//# sourceMappingURL=blog.service.js.map