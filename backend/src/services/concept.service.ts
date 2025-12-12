import prisma from "../utils/prisma.js";

const parseJSON = (str: string | null): any => {
  if (!str) return null;
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
};

export const findAllConcepts = async () => {
  const raw = await prisma.concept.findMany();
  return raw.map(c => ({
    ...c,
    embedding: parseJSON(c.embedding) as number[] | null,
    blogPostIds: (parseJSON(c.blogPostIds) || []) as string[],
    relatedIds: (parseJSON(c.relatedIds) || []) as string[]
  }));
};

export const findConceptDetails = async (id: string) => {
  const conceptRaw = await prisma.concept.findUnique({ where: { id } });
  if (!conceptRaw) return null;

  const concept = {
    ...conceptRaw,
    embedding: parseJSON(conceptRaw.embedding) as number[] | null,
    blogPostIds: (parseJSON(conceptRaw.blogPostIds) || []) as string[],
    relatedIds: (parseJSON(conceptRaw.relatedIds) || []) as string[]
  };

  const blogPostsRaw = await prisma.blogPost.findMany({
    where: { id: { in: concept.blogPostIds } }
  });

  const blogPosts = blogPostsRaw.map(b => ({
    ...b,
    embedding: parseJSON(b.embedding) as number[] | null,
    conceptIds: (parseJSON(b.conceptIds) || []) as string[],
    relatedIds: (parseJSON(b.relatedIds) || []) as string[]
  }));

  const relatedConceptsRaw = await prisma.concept.findMany({
    where: { id: { in: concept.relatedIds } }
  });

  const relatedConcepts = relatedConceptsRaw.map(c => ({
    ...c,
    embedding: parseJSON(c.embedding) as number[] | null,
    blogPostIds: (parseJSON(c.blogPostIds) || []) as string[],
    relatedIds: (parseJSON(c.relatedIds) || []) as string[]
  }));

  return {
    ...concept,
    blogs: blogPosts,
    related: relatedConcepts
  };
};