import { Link } from 'react-router-dom';
import { Sparkles, PenTool, Search } from 'lucide-react';
import { motion } from 'framer-motion';

const Navbar = () => {
    return (
        <motion.nav
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4"
        >
            <div className="glass-panel rounded-full px-6 py-3 flex items-center justify-between gap-12 backdrop-blur-3xl bg-black/40 border-white/10 shadow-2xl shadow-purple-900/20">
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="relative">
                        <div className="absolute inset-0 bg-purple-500 rounded-lg blur opacity-40 group-hover:opacity-100 transition-opacity duration-500" />
                        <div className="relative p-2 bg-gradient-to-tr from-purple-600 to-blue-600 rounded-xl group-hover:rotate-12 transition-transform duration-500 shadow-lg">
                            <Sparkles className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    <span className="font-bold text-xl tracking-tight text-white group-hover:glow-text transition-all duration-300">
                        Synapse<span className="font-light text-white/50">AI</span>
                    </span>
                </Link>

                <div className="flex items-center gap-2">
                    <Link to="/create">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="group relative flex items-center gap-2 bg-white text-black pl-4 pr-5 py-2.5 rounded-full font-bold text-sm shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_-5px_rgba(255,255,255,0.5)] transition-shadow overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-100 to-blue-100 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <PenTool className="w-4 h-4 relative z-10 group-hover:rotate-12 transition-transform" />
                            <span className="relative z-10">Write</span>
                        </motion.button>
                    </Link>
                </div>
            </div>
        </motion.nav>
    );
};

export default Navbar;
