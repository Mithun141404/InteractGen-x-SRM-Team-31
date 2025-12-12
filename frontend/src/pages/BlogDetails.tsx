import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBlogById } from '../api/client';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowLeft, Share2, Volume2, StopCircle } from 'lucide-react';
// import { Skeleton } from '../components/Skeleton';

const BlogDetails = () => {
    const { id } = useParams();
    const [blog, setBlog] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    useEffect(() => {
        if (!id) return;
        setLoading(true);
        window.scrollTo(0, 0);
        getBlogById(id)
            .then(setBlog)
            .catch(console.error)
            .finally(() => setLoading(false));
        
        return () => {
            window.speechSynthesis.cancel();
        };
    }, [id]);

    const handleSpeak = () => {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(blog.content);
            utterance.onend = () => setIsSpeaking(false);
            window.speechSynthesis.speak(utterance);
            setIsSpeaking(true);
        }
    };

    const handleStopSpeak = () => {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    if (!blog) return <div className="text-center py-20 text-gray-400">Blog not found</div>;

    return (
        <div className="max-w-4xl mx-auto py-12">
            <motion.div
                className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-blue-500 origin-left z-50"
                style={{ scaleX }}
            />
            
            <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Search
            </Link>

            <motion.article
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel p-8 md:p-12 rounded-[2rem] relative overflow-hidden mb-12"
            >
                <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2" />

                <div className="relative z-10">
                    <div className="flex gap-2 flex-wrap mb-6">
                        {blog.concepts?.map((c: any) => (
                            <Link key={c.id} to={`/concept/${c.id}`}>
                                <span className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-purple-300 text-sm font-medium hover:bg-white/10 hover:border-purple-500/30 transition-all cursor-pointer">
                                    {c.name}
                                </span>
                            </Link>
                        ))}
                    </div>

                    <h1 className="text-4xl md:text-6xl font-bold mb-8 leading-tight tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
                        {blog.title}
                    </h1>

                    <div className="flex items-center gap-6 text-gray-400 text-sm mb-12 border-b border-white/10 pb-8 font-medium">
                        <span>
                            {new Date(blog.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-gray-600" />
                        <span>{Math.ceil(blog.content.length / 1000)} min read</span>
                        
                        <div className="ml-auto flex items-center gap-4">
                            <button 
                                onClick={isSpeaking ? handleStopSpeak : handleSpeak}
                                className="flex items-center gap-2 hover:text-white transition-colors group"
                            >
                                {isSpeaking ? (
                                    <>
                                        <StopCircle className="w-4 h-4 text-red-400 group-hover:text-red-300 transition-colors" />
                                        <span className="text-red-400 group-hover:text-red-300">Stop</span>
                                    </>
                                ) : (
                                    <>
                                        <Volume2 className="w-4 h-4 group-hover:text-purple-400 transition-colors" />
                                        Listen
                                    </>
                                )}
                            </button>
                            <button className="flex items-center gap-2 hover:text-white transition-colors group">
                                <Share2 className="w-4 h-4 group-hover:text-purple-400 transition-colors" />
                                Share
                            </button>
                        </div>
                    </div>

                    <div className="prose prose-invert prose-lg max-w-none prose-headings:text-white prose-a:text-purple-400 prose-strong:text-white text-gray-300 leading-relaxed">
                        {blog.content.split('\n').map((paragraph: string, idx: number) => (
                            paragraph.trim() && <p key={idx} className="mb-6">{paragraph}</p>
                        ))}
                    </div>
                </div>
            </motion.article>

            {blog.related && blog.related.length > 0 && (
                <div className="mt-20">
                    <h2 className="text-2xl font-bold mb-8 text-white">
                        Related Readings
                    </h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        {blog.related.map((related: any) => (
                            <Link key={related.id} to={`/blog/${related.id}`}>
                                <motion.div 
                                    whileHover={{ y: -5 }}
                                    className="glass-panel p-8 rounded-3xl hover:bg-white/10 transition-all cursor-pointer h-full flex flex-col group border-white/5 hover:border-purple-500/20"
                                >
                                    <h3 className="text-xl font-bold mb-3 line-clamp-2 group-hover:text-purple-300 transition-colors">{related.title}</h3>
                                    <p className="text-gray-400 text-sm line-clamp-3 mb-6 flex-1 leading-relaxed">
                                        {related.excerpt || related.content.substring(0, 100) + "..."}
                                    </p>
                                    <div className="flex items-center text-white text-sm font-medium mt-auto">
                                        Read Article <ArrowLeft className="w-4 h-4 ml-2 rotate-180 group-hover:translate-x-1 transition-transform text-purple-400" />
                                    </div>
                                </motion.div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default BlogDetails;
