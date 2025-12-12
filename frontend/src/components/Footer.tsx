import { Github, Twitter, Linkedin, Heart } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="border-t border-white/10 bg-black/50 backdrop-blur-xl mt-auto">
            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="grid md:grid-cols-4 gap-8 mb-12">
                    <div className="col-span-2">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-gradient-to-tr from-purple-600 to-blue-500 rounded-lg">
                                <Heart className="w-4 h-4 text-white fill-white" />
                            </div>
                            <span className="font-bold text-xl tracking-tight text-white">
                                Synapse<span className="font-light text-white/50">AI</span>
                            </span>
                        </div>
                        <p className="text-gray-400 max-w-sm leading-relaxed">
                            A semantic search engine that understands context, connecting you to the knowledge that matters most.
                        </p>
                    </div>
                    
                    <div>
                        <h4 className="font-bold text-white mb-4">Platform</h4>
                        <ul className="space-y-2 text-gray-400 text-sm">
                            <li className="hover:text-purple-400 cursor-pointer transition-colors">Discover</li>
                            <li className="hover:text-purple-400 cursor-pointer transition-colors">Write</li>
                            <li className="hover:text-purple-400 cursor-pointer transition-colors">Concepts</li>
                            <li className="hover:text-purple-400 cursor-pointer transition-colors">API</li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-bold text-white mb-4">Connect</h4>
                        <div className="flex gap-4">
                            <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-white/10 hover:text-purple-400 transition-colors">
                                <Github className="w-5 h-5" />
                            </a>
                            <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-white/10 hover:text-blue-400 transition-colors">
                                <Twitter className="w-5 h-5" />
                            </a>
                            <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-white/10 hover:text-blue-600 transition-colors">
                                <Linkedin className="w-5 h-5" />
                            </a>
                        </div>
                    </div>
                </div>
                
                <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
                    <p>&copy; 2025 SynapseAI. All rights reserved.</p>
                    <div className="flex gap-6">
                        <span className="hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
                        <span className="hover:text-white cursor-pointer transition-colors">Terms of Service</span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;