import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getConceptById } from '../api/client';
import { motion } from 'framer-motion';
import { ArrowRight, Hash, ArrowLeft, Layers, BookOpen } from 'lucide-react';

const ConceptDetails = () => {
    const { id } = useParams();
    const [concept, setConcept] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        setLoading(true);
        window.scrollTo(0, 0);
        getConceptById(id)
            .then(setConcept)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    if (!concept) return <div className="text-center py-20 text-gray-400">Concept not found</div>;

    return (
        <div className="max-w-5xl mx-auto py-12 md:py-20">
            <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Search
            </Link>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-16"
            >
                <div className="inline-flex items-center gap-2 py-1 px-3 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm mb-6">
                    <Layers className="w-4 h-4" />
                    <span>Core Concept</span>
                </div>
                <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
                    {concept.name}
                </h1>
                <p className="text-xl text-gray-400 max-w-2xl leading-relaxed">
                    Explore all knowledge and insights related to this concept.
                </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-purple-400" />
                        Related Articles
                    </h2>
                    
                    {concept.blogPosts && concept.blogPosts.length > 0 ? (
                        concept.blogPosts.map((blog: any, idx: number) => (
                            <motion.div
                                key={blog.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                            >
                                <Link to={`/blog/${blog.id}`}>
                                    <div className="group glass-panel p-8 rounded-3xl hover:bg-white/10 transition-all duration-300 cursor-pointer relative overflow-hidden border-white/5 hover:border-purple-500/20">
                                        <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
                                            <ArrowRight className="w-6 h-6 text-purple-400" />
                                        </div>

                                        <h3 className="text-2xl font-bold mb-3 text-gray-100 group-hover:text-purple-300 transition-colors">
                                            {blog.title}
                                        </h3>
                                        <p className="text-gray-400 line-clamp-2 leading-relaxed group-hover:text-gray-300 transition-colors">
                                            {blog.excerpt || blog.content?.substring(0, 150) + "..."}
                                        </p>
                                    </div>
                                </Link>
                            </motion.div>
                        ))
                    ) : (
                        <div className="text-gray-500 italic">No articles found for this concept yet.</div>
                    )}
                </div>

                <div className="space-y-6">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <Hash className="w-5 h-5 text-blue-400" />
                        Related Concepts
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {concept.relatedConcepts && concept.relatedConcepts.length > 0 ? (
                            concept.relatedConcepts.map((related: any) => (
                                <Link key={related.id} to={`/concept/${related.id}`}>
                                    <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-blue-500/30 transition-all cursor-pointer text-gray-300 hover:text-white text-sm block">
                                        {related.name}
                                    </span>
                                </Link>
                            ))
                        ) : (
                            <div className="text-gray-500 text-sm italic">No related concepts found.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConceptDetails;
