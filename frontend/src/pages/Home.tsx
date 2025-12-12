import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, Hash, Sparkles, TrendingUp, Mic } from 'lucide-react';
import { searchBlogs, getAllConcepts } from '../api/client';
import { Link } from 'react-router-dom';
// import { BlogCardSkeleton } from '../components/Skeleton';

const Home = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [concepts, setConcepts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [isListening, setIsListening] = useState(false);

    useEffect(() => {
        const fetchConcepts = async () => {
            try {
                const data = await getAllConcepts();
                setConcepts(data);
            } catch (err) {
                console.error("Failed to fetch concepts", err);
            }
        };
        fetchConcepts();
    }, []);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        setResults([]); // Clear previous results immediately
        setHasSearched(false); // Reset search state
        
        try {
            const data = await searchBlogs(query);
            // The backend returns { results: [...] } or just [...] depending on implementation
            // Based on search.controller.ts, it returns res.json(results) which is an array.
            // But let's be safe.
            const searchResults = Array.isArray(data) ? data : (data.results || []);
            setResults(searchResults);
            setHasSearched(true);
        } catch (err) {
            console.error(err);
            setResults([]); // Ensure results are empty on error
            setHasSearched(true); // Trigger the "No Results" view even on error
        } finally {
            setLoading(false);
        }
    };

    const startListening = () => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-US';

            recognition.onstart = () => setIsListening(true);
            recognition.onresult = (event: any) => {
                const transcript = event.results[0][0].transcript;
                setQuery(transcript);
            };
            recognition.onerror = (event: any) => {
                console.error("Speech recognition error", event.error);
                setIsListening(false);
                if (event.error === 'not-allowed') {
                    alert("Microphone access was denied. Please allow microphone access to use voice search.");
                }
            };
            recognition.onend = () => setIsListening(false);
            recognition.start();
        } else {
            alert("Voice search is not supported in this browser. Please use Chrome, Edge, or Safari.");
        }
    };

    return (
        <div className="max-w-5xl mx-auto py-12 md:py-20">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-16"
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="inline-flex items-center gap-2 py-1.5 px-5 rounded-full bg-white/5 border border-white/10 text-sm mb-8 text-purple-300 backdrop-blur-md shadow-lg shadow-purple-500/10"
                >
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                    </span>
                    <span className="font-medium tracking-wide">Powered by Semantic AI</span>
                </motion.div>

                <div className="relative z-10">
                    <h1 className="text-6xl md:text-8xl font-bold mb-8 tracking-tighter leading-tight">
                        Discover
                        <span className="block mt-2 bg-gradient-to-r from-purple-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent animate-gradient pb-4">
                            Knowledge
                        </span>
                    </h1>

                    <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-16 leading-relaxed font-light">
                        Experience a new way to search. Our AI understands context and meaning, connecting you to the ideas that matter most.
                    </p>
                </div>

                <form onSubmit={handleSearch} className="max-w-3xl mx-auto relative group z-20">
                    {/* Glowing background effect */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 animate-gradient" />

                    <div className="relative flex items-center bg-black/60 backdrop-blur-2xl border border-white/10 rounded-full px-8 py-5 shadow-2xl transition-all duration-300 group-focus-within:border-purple-500/50 group-focus-within:bg-black/80 group-focus-within:shadow-purple-500/20 group-focus-within:scale-[1.02]">
                        <Search className="w-6 h-6 text-gray-400 mr-5 group-focus-within:text-purple-400 transition-colors" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Ask anything... (e.g. 'How does encryption work?')"
                            className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500 text-xl font-light"
                        />
                        <button
                            type="button"
                            onClick={startListening}
                            className={`p-2 rounded-full transition-all ${isListening ? 'bg-red-500/20 text-red-400 animate-pulse' : 'hover:bg-white/10 text-gray-400 hover:text-white'}`}
                        >
                            <Mic className="w-5 h-5" />
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="ml-4 p-3.5 bg-white text-black rounded-full hover:bg-purple-100 transition-all duration-300 disabled:opacity-50 hover:scale-110 active:scale-95 shadow-lg shadow-white/20"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <ArrowRight className="w-5 h-5" />
                            )}
                        </button>
                    </div>
                </form>
            </motion.div>

            {/* Concepts Section - Only show if not searching or no results yet */}
            {!hasSearched && concepts.length > 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="mb-32 overflow-hidden"
                >
                    <div className="flex items-center gap-3 mb-8 text-gray-400 text-sm uppercase tracking-widest font-semibold justify-center opacity-60">
                        <TrendingUp className="w-4 h-4" />
                        <span>Trending Concepts</span>
                    </div>
                    
                    <div className="relative flex overflow-x-hidden group">
                        <div className="animate-marquee whitespace-nowrap flex gap-4 pause-on-hover">
                            {[...concepts, ...concepts, ...concepts].map((concept, idx) => (
                                <Link key={`${concept.id}-${idx}`} to={`/concept/${concept.id}`}>
                                    <div
                                        className="inline-block px-6 py-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-purple-500/30 transition-all cursor-pointer text-gray-300 hover:text-white text-sm font-medium shadow-lg hover:shadow-purple-500/20 backdrop-blur-md"
                                    >
                                        {concept.name}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </motion.div>
            )}

            <div className="space-y-8 px-4">
                {/* {loading ? (
                    <div className="space-y-8">
                        {[1, 2, 3].map((i) => (
                            <BlogCardSkeleton key={i} />
                        ))}
                    </div>
                ) : ( */}
                    <AnimatePresence mode="popLayout">
                        {results.map((blog, idx) => (
                            <motion.div
                                key={blog.id}
                                initial={{ opacity: 0, y: 50 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ delay: idx * 0.1, duration: 0.6, ease: "easeOut" }}
                                layout
                            >
                                <Link to={`/blog/${blog.id}`}>
                                    <div className="group glass-panel p-8 md:p-10 rounded-[2.5rem] hover:bg-white/[0.08] transition-all duration-500 cursor-pointer relative overflow-hidden border-white/5 hover:border-purple-500/20 hover:shadow-2xl hover:shadow-purple-900/10">
                                        <div className="absolute top-0 right-0 p-10 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-x-10 group-hover:translate-x-0 rotate-45 group-hover:rotate-0">
                                            <ArrowRight className="w-8 h-8 text-purple-400" />
                                        </div>

                                        <div className="flex items-center gap-4 mb-6">
                                            {blog.score !== undefined && (
                                                <div className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono tracking-wider border ${blog.score > 0.8 ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                                                    {Math.round(blog.score * 100)}% MATCH
                                                </div>
                                            )}
                                            <span className="flex items-center gap-2 text-xs text-gray-500 font-medium tracking-wide">
                                                <Hash className="w-3 h-3" />
                                                BLOG POST
                                            </span>
                                        </div>

                                        <h3 className="text-3xl md:text-4xl font-bold mb-4 text-gray-100 group-hover:glow-text transition-colors duration-300">
                                            {blog.title}
                                        </h3>
                                        <p className="text-gray-400 text-lg leading-relaxed group-hover:text-gray-300 transition-colors max-w-3xl">
                                            {blog.excerpt || blog.content?.substring(0, 180) + "..."}
                                        </p>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                {/* )} */}

                {hasSearched && results.length === 0 && !loading && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                        onClick={() => setHasSearched(false)}
                    >
                        <motion.div 
                            className="bg-[#0a0a0a] border border-white/10 p-8 md:p-12 rounded-3xl max-w-lg w-full text-center shadow-2xl shadow-purple-900/20 relative overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500" />
                            
                            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/5 border border-white/10 mb-8">
                                <Search className="w-8 h-8 text-gray-400" />
                            </div>
                            
                            <h3 className="text-3xl font-bold text-white mb-4">No Relevant Content Found</h3>
                            <p className="text-gray-400 text-lg mb-8 leading-relaxed">
                                We couldn't find any blog posts that match "<span className="text-purple-400 font-medium">{query}</span>". 
                                Our AI filters out irrelevant results to ensure quality.
                            </p>
                            
                            <button
                                onClick={() => setHasSearched(false)}
                                className="px-8 py-3 bg-white text-black rounded-full font-bold hover:bg-gray-200 transition-colors"
                            >
                                Clear Search
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default Home;
