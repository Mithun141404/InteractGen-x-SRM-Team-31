import prisma from "../utils/prisma.js";

const parseJSON = (str: string | null): any => {
  if (!str) return null;
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
};

export const findBlogDetails = async (id: string) => {
  const blogRaw = await prisma.blogPost.findUnique({ where: { id } });
  if (!blogRaw) return null;

  const blog = {
    ...blogRaw,
    conceptIds: (parseJSON(blogRaw.conceptIds) || []) as string[],
    relatedIds: (parseJSON(blogRaw.relatedIds) || []) as string[],
    embedding: parseJSON(blogRaw.embedding) as number[] | null
  };

  const relatedBlogsRaw = await prisma.blogPost.findMany({
    where: { id: { in: blog.relatedIds } }
  });
  const relatedBlogs = relatedBlogsRaw.map(b => ({
    ...b,
    embedding: parseJSON(b.embedding) as number[] | null,
    conceptIds: (parseJSON(b.conceptIds) || []) as string[],
    relatedIds: (parseJSON(b.relatedIds) || []) as string[]
  }));

  const conceptsRaw = await prisma.concept.findMany({
    where: { id: { in: blog.conceptIds } }
  });
  const concepts = conceptsRaw.map(c => ({
    ...c,
    embedding: parseJSON(c.embedding) as number[] | null,
    blogPostIds: (parseJSON(c.blogPostIds) || []) as string[],
    relatedIds: (parseJSON(c.relatedIds) || []) as string[]
  }));

  return {
    ...blog,
    concepts,
    related: relatedBlogs
  };
};