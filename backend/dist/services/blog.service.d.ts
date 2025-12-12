export declare const findBlogDetails: (id: string) => Promise<{
    concepts: {
        embedding: number[] | null;
        blogPostIds: string[];
        relatedIds: string[];
        id: string;
        name: string;
        slug: string | null;
        createdAt: Date;
    }[];
    related: {
        embedding: number[] | null;
        conceptIds: string[];
        relatedIds: string[];
        id: string;
        slug: string | null;
        createdAt: Date;
        title: string;
        content: string;
        excerpt: string | null;
    }[];
    conceptIds: string[];
    relatedIds: string[];
    embedding: number[] | null;
    id: string;
    slug: string | null;
    createdAt: Date;
    title: string;
    content: string;
    excerpt: string | null;
}>;
//# sourceMappingURL=blog.service.d.ts.map