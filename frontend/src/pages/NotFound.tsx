import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, AlertCircle } from 'lucide-react';

const NotFound = () => {
    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4 relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
            </div>

            <div className="text-center relative z-10 max-w-2xl mx-auto">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8 relative inline-block"
                >
                    <h1 className="text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-500 to-cyan-400 tracking-tighter blur-sm absolute inset-0 animate-pulse">
                        404
                    </h1>
                    <h1 className="text-9xl font-bold text-white tracking-tighter relative">
                        404
                    </h1>
                </motion.div>

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                        Lost in the Synapse
                    </h2>
                    <p className="text-xl text-gray-400 mb-10 leading-relaxed">
                        The concept you're looking for hasn't been indexed in our neural network yet. 
                        It might have drifted into the void or never existed at all.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link to="/">
                            <button className="px-8 py-4 rounded-full bg-white text-black font-medium hover:bg-purple-50 transition-all hover:scale-105 active:scale-95 flex items-center gap-2 shadow-lg shadow-white/10">
                                <Home className="w-5 h-5" />
                                Return Home
                            </button>
                        </Link>
                        <Link to="/">
                            <button className="px-8 py-4 rounded-full bg-white/5 border border-white/10 text-white font-medium hover:bg-white/10 transition-all hover:scale-105 active:scale-95 flex items-center gap-2 backdrop-blur-md">
                                <Search className="w-5 h-5" />
                                Search Concepts
                            </button>
                        </Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default NotFound;
