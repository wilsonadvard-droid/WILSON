/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Share2, Info, Sparkles, ExternalLink } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { cn } from './lib/utils';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface AuraState {
  image: string;
  quote: string;
  author: string;
  vibe: string;
  colors: string[];
}

export default function App() {
  const [state, setState] = useState<AuraState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const generateAura = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Get a random image seed
      const seed = Math.floor(Math.random() * 10000);
      const imageUrl = `https://picsum.photos/seed/${seed}/1920/1080`;

      // 2. Use Gemini to generate a random quote and its "vibe"
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Generate a random, deeply philosophical or poetic quote. Also provide a 3-word 'vibe' description (e.g., 'Ethereal, Melancholy, Vast') and a list of 3 hex colors that match this vibe. Return as JSON: { \"quote\": \"...\", \"author\": \"...\", \"vibe\": \"...\", \"colors\": [\"#...\", \"#...\", \"#...\"] }",
        config: {
          responseMimeType: "application/json",
        },
      });

      const data = JSON.parse(response.text || '{}');
      
      setState({
        image: imageUrl,
        quote: data.quote || "The universe is not outside of you. Look inside yourself; everything that you want, you already are.",
        author: data.author || "Rumi",
        vibe: data.vibe || "Infinite, Warm, Eternal",
        colors: data.colors || ["#3a1510", "#ff4e00", "#0a0502"],
      });
    } catch (err) {
      console.error("Failed to generate aura:", err);
      setError("The universe is currently misaligned. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    generateAura();
  }, [generateAura]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-6 sm:p-12">
      {/* Dynamic Background */}
      <AnimatePresence mode="wait">
        {state && (
          <motion.div
            key={state.image}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            className="absolute inset-0 z-0"
          >
            <div 
              className="absolute inset-0 opacity-40 blur-[100px]"
              style={{
                background: `radial-gradient(circle at 20% 30%, ${state.colors[0]} 0%, transparent 50%),
                            radial-gradient(circle at 80% 70%, ${state.colors[1]} 0%, transparent 50%)`
              }}
            />
            <img
              src={state.image}
              alt="Atmospheric background"
              className="w-full h-full object-cover opacity-30 grayscale-[0.5]"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="relative z-10 w-full max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <RefreshCw className="w-8 h-8 animate-spin text-white/50" />
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-white/40">Aligning frequencies...</p>
            </motion.div>
          ) : state ? (
            <motion.div
              key="content"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center text-center gap-12"
            >
              {/* Vibe Label */}
              <div className="flex flex-col items-center gap-3">
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="px-4 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md"
                >
                  <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/60">
                    {state.vibe}
                  </span>
                </motion.div>
                <div className="h-12 w-[1px] bg-gradient-to-b from-white/20 to-transparent" />
              </div>

              {/* Quote */}
              <div className="space-y-8 max-w-3xl">
                <motion.h1 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6, duration: 1.2 }}
                  className="font-serif text-4xl sm:text-6xl md:text-7xl font-light leading-[1.1] tracking-tight text-white/90 italic"
                >
                  "{state.quote}"
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="font-mono text-xs tracking-[0.1em] uppercase text-white/40"
                >
                  — {state.author}
                </motion.p>
              </div>

              {/* Actions */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 }}
                className="flex items-center gap-6"
              >
                <button
                  onClick={generateAura}
                  className="group relative flex items-center justify-center w-16 h-16 rounded-full border border-white/10 bg-white/5 backdrop-blur-xl hover:bg-white/10 transition-all active:scale-95"
                  title="New Aura"
                >
                  <RefreshCw className="w-5 h-5 text-white/70 group-hover:rotate-180 transition-transform duration-700" />
                </button>
                
                <div className="flex gap-2">
                  <button className="p-3 rounded-full border border-white/5 bg-white/5 hover:bg-white/10 transition-colors">
                    <Share2 className="w-4 h-4 text-white/50" />
                  </button>
                  <button className="p-3 rounded-full border border-white/5 bg-white/5 hover:bg-white/10 transition-colors">
                    <Info className="w-4 h-4 text-white/50" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          ) : error ? (
            <div className="text-center space-y-4">
              <p className="text-white/60 font-serif italic text-xl">{error}</p>
              <button 
                onClick={generateAura}
                className="font-mono text-[10px] tracking-widest uppercase border-b border-white/20 pb-1 hover:border-white/60 transition-colors"
              >
                Reconnect
              </button>
            </div>
          ) : null}
        </AnimatePresence>
      </main>

      {/* UI Elements */}
      <div className="fixed top-8 left-8 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/10">
            <Sparkles className="w-4 h-4 text-white/80" />
          </div>
          <span className="font-mono text-[11px] tracking-[0.4em] uppercase font-semibold text-white/80">Aura</span>
        </div>
      </div>

      <div className="fixed bottom-8 right-8 z-50 flex items-center gap-4">
        <a 
          href={state?.image} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 font-mono text-[9px] tracking-widest uppercase text-white/30 hover:text-white/60 transition-colors"
        >
          Source <ExternalLink className="w-2.5 h-2.5" />
        </a>
      </div>

      {/* Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-[100] opacity-[0.03] mix-blend-overlay">
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <filter id="noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>
      </div>
    </div>
  );
}
