import prisma from "../utils/prisma.js";
const stringify = (val) => JSON.stringify(val);
async function main() {
    console.log("🌱 Seeding database...");
    // Clear existing data (optional)
    await prisma.blogPost.deleteMany({});
    await prisma.concept.deleteMany({});
    console.log("✔ Cleared old data");
    // Step 1: Create Concepts
    const cryptography = await prisma.concept.create({
        data: {
            name: "Cryptography",
            slug: "cryptography",
            blogPostIds: stringify([]),
            relatedIds: stringify([]),
        },
    });
    const security = await prisma.concept.create({
        data: {
            name: "Security",
            slug: "security",
            blogPostIds: stringify([]),
            relatedIds: stringify([]),
        },
    });
    const ai = await prisma.concept.create({
        data: {
            name: "Artificial Intelligence",
            slug: "ai",
            blogPostIds: stringify([]),
            relatedIds: stringify([]),
        },
    });
    console.log("✔ Concepts created");
    // Step 2: Create Blog Posts
    const blog1 = await prisma.blogPost.create({
        data: {
            title: "Introduction to Cryptography",
            slug: "intro-cryptography",
            content: "Cryptography is the science of secure communication...",
            excerpt: "Cryptography basics...",
            conceptIds: stringify([cryptography.id]),
            relatedIds: stringify([]),
            embedding: null,
        },
    });
    const blog2 = await prisma.blogPost.create({
        data: {
            title: "How Encryption Works",
            slug: "how-encryption-works",
            content: "Encryption protects data by converting it into unreadable form...",
            excerpt: "How modern encryption works...",
            conceptIds: stringify([cryptography.id, security.id]),
            relatedIds: stringify([]),
            embedding: null,
        },
    });
    const blog3 = await prisma.blogPost.create({
        data: {
            title: "AI in Cybersecurity",
            slug: "ai-in-security",
            content: "AI is revolutionizing intrusion detection and threat analysis...",
            excerpt: "AI's impact on modern security...",
            conceptIds: stringify([ai.id, security.id]),
            relatedIds: stringify([]),
            embedding: null,
        },
    });
    console.log("✔ BlogPosts created");
    // Step 3: Create Relations
    // For SQLite simple seeding, we just overwrite the field with the final array
    // Concept → BlogPost mapping
    await prisma.concept.update({
        where: { id: cryptography.id },
        data: { blogPostIds: stringify([blog1.id, blog2.id]) },
    });
    await prisma.concept.update({
        where: { id: security.id },
        data: { blogPostIds: stringify([blog2.id, blog3.id]) },
    });
    await prisma.concept.update({
        where: { id: ai.id },
        data: { blogPostIds: stringify([blog3.id]) },
    });
    // Related Concepts
    await prisma.concept.update({
        where: { id: cryptography.id },
        data: { relatedIds: stringify([security.id]) },
    });
    await prisma.concept.update({
        where: { id: security.id },
        data: { relatedIds: stringify([cryptography.id, ai.id]) },
    });
    await prisma.concept.update({
        where: { id: ai.id },
        data: { relatedIds: stringify([security.id]) },
    });
    // Related Blogs (semantic relations)
    await prisma.blogPost.update({
        where: { id: blog1.id },
        data: { relatedIds: stringify([blog2.id]) },
    });
    await prisma.blogPost.update({
        where: { id: blog2.id },
        data: { relatedIds: stringify([blog1.id, blog3.id]) },
    });
    await prisma.blogPost.update({
        where: { id: blog3.id },
        data: { relatedIds: stringify([blog2.id]) },
    });
    console.log("✔ Relations created");
    console.log("🌱 Database seeding complete!");
}
main()
    .catch((e) => {
    console.error(e);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map