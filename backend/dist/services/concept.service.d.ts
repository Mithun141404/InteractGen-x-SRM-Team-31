export declare const findAllConcepts: () => Promise<{
    embedding: number[] | null;
    blogPostIds: string[];
    relatedIds: string[];
    id: string;
    name: string;
    slug: string | null;
    createdAt: Date;
}[]>;
export declare const findConceptDetails: (id: string) => Promise<{
    blogs: {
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
    related: {
        embedding: number[] | null;
        blogPostIds: string[];
        relatedIds: string[];
        id: string;
        name: string;
        slug: string | null;
        createdAt: Date;
    }[];
    embedding: number[] | null;
    blogPostIds: string[];
    relatedIds: string[];
    id: string;
    name: string;
    slug: string | null;
    createdAt: Date;
}>;
//# sourceMappingURL=concept.service.d.ts.map