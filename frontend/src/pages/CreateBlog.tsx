import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createBlog } from '../api/client';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Save, Type, FileText, AlignLeft, PenTool, Mic, Eye, Edit3, Wand2, RotateCcw, Bot } from 'lucide-react';

const CreateBlog = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        excerpt: ''
    });
    const [loading, setLoading] = useState(false);
    const [isPreview, setIsPreview] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [aiLoading, setAiLoading] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    // Auto-save functionality
    useEffect(() => {
        const saved = localStorage.getItem('blog-draft');
        if (saved) {
            setFormData(JSON.parse(saved));
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('blog-draft', JSON.stringify(formData));
    }, [formData]);

    const recognitionRef = useRef<any>(null);

    const toggleListening = () => {
        if (isListening) {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            setIsListening(false);
        } else {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            if (SpeechRecognition) {
                const recognition = new SpeechRecognition();
                recognition.continuous = true;
                recognition.interimResults = true;
                recognition.lang = 'en-US';
                
                recognitionRef.current = recognition;

                let finalTranscript = formData.content;

                recognition.onstart = () => setIsListening(true);
                recognition.onresult = (event: any) => {
                    let interimTranscript = '';
                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                        if (event.results[i].isFinal) {
                            finalTranscript += ' ' + event.results[i][0].transcript;
                        } else {
                            interimTranscript += event.results[i][0].transcript;
                        }
                    }
                    setFormData(prev => ({ ...prev, content: finalTranscript + interimTranscript }));
                };
                recognition.onerror = (event: any) => {
                    console.error("Speech recognition error", event.error);
                    setIsListening(false);
                };
                recognition.onend = () => setIsListening(false);
                recognition.start();
            } else {
                alert("Voice typing is not supported in this browser.");
            }
        }
    };

    // Mock AI Enhancement
    const handleAiEnhance = () => {
        setAiLoading(true);
        
        setTimeout(() => {
            setAiLoading(false);
            const content = formData.content.toLowerCase();
            let suggestion = "";

            if (!content.trim()) {
                suggestion = "Start with a compelling hook or a question to grab the reader's attention!";
            } else if (content.length < 200) {
                suggestion = "Great start! Try expanding on your main point with a specific example or anecdote to add depth.";
            } else if (content.includes("code") || content.includes("function") || content.includes("api") || content.includes("programming")) {
                suggestion = "Since you're discussing technical topics, consider adding a code snippet or pseudocode to demonstrate this concept clearly.";
            } else if (content.includes("tutorial") || content.includes("how to") || content.includes("guide")) {
                suggestion = "For tutorials, using numbered lists or step-by-step bullet points makes the content much easier to follow.";
            } else if (content.includes("data") || content.includes("chart") || content.includes("graph") || content.includes("statistics")) {
                suggestion = "Visualizing this data might help. Describe what the chart would look like or summarize the key trend.";
            } else if (!content.includes("?")) {
                suggestion = "Try engaging the reader by asking a rhetorical question about this topic to provoke thought.";
            } else if (content.split('\n').length < 3 && content.length > 500) {
                suggestion = "This text is getting quite dense. Consider breaking it into smaller paragraphs (3-4 sentences each) for better readability.";
            } else if (content.includes("conclusion") || content.includes("summary") || content.includes("finally")) {
                suggestion = "You're wrapping up! Ensure you have a strong call to action or a final thought that ties everything back to your title.";
            } else {
                 const genericSuggestions = [
                    "Consider adding a counter-argument to strengthen your position.",
                    "You could add a relevant quote here to add authority to your claims.",
                    "Ensure your tone remains consistent throughout the piece.",
                    "Maybe summarize the key takeaways before moving to the next section.",
                    "Consider adding a metaphor to explain this complex concept more simply."
                ];
                suggestion = genericSuggestions[Math.floor(Math.random() * genericSuggestions.length)];
            }
            
            setFormData(prev => ({
                ...prev,
                content: prev.content + `\n\n[AI Suggestion]: ${suggestion}`
            }));
        }, 1500);
    };

    const generateMockDraft = (title: string) => {
        let generatedContent = "";
        const lowerTitle = title.toLowerCase();
        
        if (lowerTitle.includes("how to")) {
            generatedContent = `In this guide, we'll explore exactly ${lowerTitle}. Whether you're a beginner or looking to refine your skills, this step-by-step walkthrough will help you achieve your goal efficiently.

## Introduction
${title} is a common challenge that many face. Understanding the core principles behind it can save you hours of frustration. By the end of this article, you'll have a working knowledge and a practical solution implemented.

## Prerequisites
Before we dive in, make sure you have the following ready:
- A basic understanding of the topic.
- The necessary tools installed (if applicable).
- A few minutes of uninterrupted time.

## Step 1: Getting Started
The first step is often the hardest, but it's crucial. Begin by setting up your environment. If you're working with software, ensure your dependencies are up to date. If this is a physical task, gather your materials.

> "The secret of getting ahead is getting started." - Mark Twain

## Step 2: The Core Process
Now that you're set up, let's get into the details. This is where the magic happens. Focus on executing each part of the process with precision. Don't rush; accuracy is more important than speed here.

## Common Pitfalls
Watch out for these common mistakes:
1. Skipping the planning phase.
2. Ignoring error messages or warning signs.
3. Overcomplicating the solution.

## Conclusion
Congratulations! You've now mastered ${lowerTitle}. Practice is key to retaining this knowledge, so try applying what you've learned to a new project immediately.`;
        } else if (lowerTitle.includes("vs") || lowerTitle.includes("versus") || lowerTitle.includes("compare")) {
            generatedContent = `When it comes to choosing between options, the debate of ${title} is a classic one. Both have their strengths and weaknesses, and the "best" choice often depends on your specific needs.

## Introduction
In the world of technology and tools, making the right choice can be daunting. Today, we're breaking down the key differences to help you decide which path is right for you.

## Key Differences at a Glance

| Feature | Option A | Option B |
|---------|-----------|-----------|
| **Cost** | Generally Lower | Premium Pricing |
| **Ease of Use** | Beginner Friendly | Steeper Learning Curve |
| **Flexibility** | Limited | Highly Customizable |

## Deep Dive: Option A
Option A is often praised for its simplicity and speed. It's the go-to choice for those who want to get up and running quickly without getting bogged down in configuration. However, it might lack some of the advanced features power users crave.

## Deep Dive: Option B
On the other hand, Option B is a powerhouse. It offers unparalleled control and scalability. If you're building something complex or need granular control, this is likely your winner. The trade-off? It requires more time to master.

## Verdict
So, which one should you choose?
- Choose **Option A** if you value speed and simplicity.
- Choose **Option B** if you need power and flexibility.

Ultimately, there is no wrong answer—only the answer that fits your project best.`;
        } else {
            generatedContent = `Let's talk about ${title}. It's a topic that has been gaining traction recently, and for good reason. In this post, we'll explore what it is, why it matters, and how you can leverage it.

## Introduction
Every now and then, a concept comes along that shifts our perspective. ${title} is one of those concepts. Whether you're an expert or a novice, there's something here for everyone.

## Main Point 1: The Fundamentals
At its core, this topic is about solving a specific problem. It simplifies complexity and provides a structured way to approach challenges. Understanding these fundamentals is the first step toward mastery.

## Main Point 2: Advanced Applications
Once you grasp the basics, the possibilities open up. You can apply these principles to optimize workflows, improve performance, and drive innovation. The only limit is your creativity.

## Real-World Examples
Consider how major companies are applying this. For instance, tech giants use similar strategies to scale their operations. By observing their success, we can learn valuable lessons for our own projects.

## Conclusion
${title} isn't just a buzzword; it's a practical tool for growth. Start small, experiment, and don't be afraid to fail. The journey of learning is just as important as the destination.`;
        }

        return {
            content: generatedContent,
            excerpt: `A comprehensive deep dive into ${title}.`
        };
    };

    const handleGenerateDraft = async () => {
        if (!formData.title.trim()) {
            alert("Please enter a title first so I can generate a draft for you!");
            return;
        }
        
        setIsGenerating(true);
        
        try {
            const API_KEY = "AIzaSyD1X6EOPxIDyaVvLvYPUVr82P5UsqfVq_Q";
            // Try gemini-1.5-flash first
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `You are a professional blog writer. Write a comprehensive and engaging blog post about "${formData.title}".
                            
                            IMPORTANT: You must return the output as a valid JSON object. Do not include any markdown formatting outside the JSON.
                            The JSON schema must be:
                            {
                                "excerpt": "A short 2-3 sentence summary of the post",
                                "content": "The full blog post content in Markdown format, including headings, introduction, main body, and conclusion."
                            }`
                        }]
                    }]
                })
            });

            if (!response.ok) {
                throw new Error("API request failed");
            }

            const data = await response.json();
            const text = data.candidates[0].content.parts[0].text;
            const jsonString = text.replace(/```json\n?|\n?```/g, '').trim();
            const generatedJson = JSON.parse(jsonString);
            
            setFormData(prev => ({
                ...prev,
                content: generatedJson.content,
                excerpt: generatedJson.excerpt
            }));

        } catch (error: any) {
            console.error("Error generating content with API, falling back to template:", error);
            
            // Fallback to local template generation
            const mockData = generateMockDraft(formData.title);
            setFormData(prev => ({
                ...prev,
                content: mockData.content,
                excerpt: mockData.excerpt
            }));
            
            // Optional: Notify user that we used a template
            // alert("AI service is busy. Generated a template draft instead.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await createBlog(formData);
            navigate(`/blog/${res.id}`);
        } catch (err) {
            console.error(err);
            alert('Failed to create blog');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-24 pb-40 px-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-12 text-center"
            >
                <div className="inline-flex items-center justify-center p-3 rounded-full bg-white/5 border border-white/10 mb-6 shadow-lg shadow-purple-900/20 backdrop-blur-3xl">
                    <PenTool className="w-6 h-6 text-purple-400" />
                </div>
                <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight">Create Entry</h1>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto font-light">
                    Share your knowledge. Our AI will automatically categorize your content and link it to relevant concepts in the knowledge graph.
                </p>
            </motion.div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="relative z-10"
            >
                <div className="glass-panel p-8 md:p-12 rounded-[2.5rem] space-y-8 border-white/10 shadow-2xl shadow-purple-900/10">
                    
                    {/* Toolbar */}
                    <div className="flex justify-end gap-2 mb-4 border-b border-white/5 pb-4">
                         <button
                            type="button"
                            onClick={() => setIsPreview(!isPreview)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${isPreview ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-transparent'}`}
                        >
                            {isPreview ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            {isPreview ? 'Edit Mode' : 'Preview'}
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({ title: '', content: '', excerpt: '' })}
                            className="p-2 rounded-xl bg-white/5 text-gray-400 hover:bg-white/10 transition-colors border border-transparent hover:border-white/10"
                            title="Reset Form"
                        >
                            <RotateCcw className="w-5 h-5" />
                        </button>
                    </div>

                    {isPreview ? (
                        <div className="animate-in fade-in duration-300">
                            <h1 className="text-4xl font-bold text-white mb-6">{formData.title || <span className="text-gray-600 italic">Untitled Post</span>}</h1>
                            {formData.excerpt && (
                                <p className="text-xl text-gray-300 mb-8 italic border-l-4 border-purple-500/50 pl-4">{formData.excerpt}</p>
                            )}
                            <div className="prose prose-invert max-w-none prose-lg">
                                {formData.content ? (
                                    formData.content.split('\n').map((paragraph, idx) => (
                                        paragraph.trim() && <p key={idx} className="text-gray-300 mb-4 leading-relaxed">{paragraph}</p>
                                    ))
                                ) : (
                                    <p className="text-gray-600 italic">No content yet...</p>
                                )}
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="space-y-3 group">
                        <div className="flex justify-between items-end">
                            <label className="flex items-center gap-2 text-gray-400 text-sm font-medium uppercase tracking-wider group-focus-within:text-purple-400 transition-colors">
                                <Type className="w-4 h-4" /> Title
                            </label>
                            <button
                                type="button"
                                onClick={handleGenerateDraft}
                                disabled={isGenerating || !formData.title}
                                className="text-xs flex items-center gap-1 text-purple-400 hover:text-purple-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isGenerating ? <Sparkles className="w-3 h-3 animate-spin" /> : <Bot className="w-3 h-3" />}
                                {isGenerating ? "Generating Draft..." : "Auto-Generate Draft"}
                            </button>
                        </div>
                        <input
                            type="text"
                            required
                            value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full bg-black/20 border border-white/10 rounded-2xl px-6 py-5 text-2xl font-bold focus:border-purple-500/50 focus:bg-black/40 focus:ring-4 focus:ring-purple-500/10 transition-all outline-none placeholder-gray-600/50"
                                    placeholder="Enter a catchy title..."
                                />
                            </div>

                            <div className="space-y-3 group">
                                <label className="flex items-center gap-2 text-gray-400 text-sm font-medium uppercase tracking-wider group-focus-within:text-purple-400 transition-colors">
                                    <AlignLeft className="w-4 h-4" /> Excerpt (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={formData.excerpt}
                                    onChange={e => setFormData({ ...formData, excerpt: e.target.value })}
                                    className="w-full bg-black/20 border border-white/10 rounded-2xl px-6 py-4 text-lg focus:border-purple-500/50 focus:bg-black/40 focus:ring-2 focus:ring-purple-500/10 transition-all outline-none placeholder-gray-600/50 text-gray-300"
                                    placeholder="A concise summary of your post..."
                                />
                            </div>

                            <div className="space-y-3 group">
                                <div className="flex justify-between items-center">
                                    <label className="flex items-center gap-2 text-gray-400 text-sm font-medium uppercase tracking-wider group-focus-within:text-purple-400 transition-colors">
                                        <FileText className="w-4 h-4" /> Content
                                    </label>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={toggleListening}
                                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border ${isListening ? 'bg-red-500/20 text-red-400 border-red-500/30 animate-pulse' : 'bg-white/5 text-gray-400 border-white/5 hover:bg-white/10'}`}
                                        >
                                            <Mic className="w-3 h-3" />
                                            {isListening ? 'Listening...' : 'Voice Type'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleAiEnhance}
                                            disabled={aiLoading}
                                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border ${aiLoading ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' : 'bg-white/5 text-gray-400 border-white/5 hover:bg-white/10'}`}
                                        >
                                            {aiLoading ? <Sparkles className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                                            {aiLoading ? 'Enhancing...' : 'AI Enhance'}
                                        </button>
                                    </div>
                                </div>
                                <textarea
                                    required
                                    rows={15}
                                    value={formData.content}
                                    onChange={e => setFormData({ ...formData, content: e.target.value })}
                                    className="w-full bg-black/20 border border-white/10 rounded-2xl px-6 py-5 text-lg leading-relaxed focus:border-purple-500/50 focus:bg-black/40 focus:ring-2 focus:ring-purple-500/10 transition-all outline-none resize-none placeholder-gray-600/50 font-light"
                                    placeholder="Start writing your thoughts here..."
                                />
                            </div>

                            <div className="flex justify-center pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="group relative inline-flex items-center gap-3 px-10 py-5 bg-white text-black rounded-full font-bold text-lg hover:shadow-[0_0_50px_-10px_rgba(255,255,255,0.4)] hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                                >
                                    {loading ? (
                                        <>
                                            <div className="absolute inset-0 bg-gradient-to-r from-purple-200 to-blue-200 opacity-50 animate-pulse rounded-full" />
                                            <Sparkles className="w-5 h-5 animate-spin text-purple-600 relative z-10" />
                                            <span className="relative z-10">AI Processing...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                                            <span className="tracking-wide">Publish Entry</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default CreateBlog;
