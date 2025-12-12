import { useGame } from "@/lib/stores/useGame";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo } from "react";

const storyTexts = [
  "In an age forgotten by time, the Lands Between fell into shadow...",
  "The Elden Ring, source of all life, was shattered by an ancient evil...",
  "From its fragments rose the Undead — cursed souls bound to eternal hunger...",
  "You are the last Tarnished, chosen by fate to restore the Ring...",
  "Or fall, as countless others have, to the endless horde...",
  "Your journey begins now. Face your destiny.",
];

export function StoryNarration() {
  const { skipStory } = useGame();
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);


  // Pre-calculate particle positions to avoid render-time randomness
  const particles = useMemo(() => {
    return Array.from({ length: 50 }).map((_, i) => ({
      left: ((i * 37) % 100),
      top: ((i * 23) % 100),
      duration: 5 + (i % 5),
      delay: (i % 10) * 0.5,
    }));
  }, []);

  useEffect(() => {
    if (currentTextIndex < storyTexts.length - 1) {
      const timer = setTimeout(() => {
        setCurrentTextIndex((prev) => prev + 1);
      }, 4000);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setIsComplete(true);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [currentTextIndex]);

  useEffect(() => {
    if (isComplete) {
      const timer = setTimeout(() => {
        skipStory();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isComplete, skipStory]);

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-black">
      {/* Video background with dark overlay */}
      <div className="absolute inset-0">
        {/* Video element - will display if video is available */}
        <video

          className="absolute inset-0 w-full h-full object-cover opacity-60"
          autoPlay
          muted
          loop
          playsInline
          poster=""
        >
          <source src="/videos/story-background.mp4" type="video/mp4" />
        </video>

        {/* Animated dark atmospheric background as fallback */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-red-950/40 to-black">
          {/* Floating particles - using pre-calculated values */}
          {particles.map((particle, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-red-500/30 rounded-full"
              style={{
                left: `${particle.left}%`,
                top: `${particle.top}%`,
              }}
              animate={{
                y: [0, -100, 0],
                opacity: [0, 0.5, 0],
                scale: [0.5, 1, 0.5],
              }}
              transition={{
                duration: particle.duration,
                repeat: Infinity,
                delay: particle.delay,
              }}
            />
          ))}

          {/* Smoke/fog effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-red-900/20 to-black/60"
            animate={{ opacity: [0.5, 0.7, 0.5] }}
            transition={{ duration: 6, repeat: Infinity }}
          />

          {/* Dark silhouette mountains */}
          <svg className="absolute bottom-0 w-full h-1/3 opacity-60" viewBox="0 0 100 30" preserveAspectRatio="none">
            <path d="M0 30 L0 20 L15 10 L25 18 L40 5 L55 15 L70 8 L85 16 L100 12 L100 30 Z" fill="#1a0505" />
            <path d="M0 30 L0 22 L20 14 L35 20 L50 10 L65 18 L80 12 L100 18 L100 30 Z" fill="#0d0202" />
          </svg>

          {/* Red glow at bottom */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-red-900/40 to-transparent" />
        </div>

        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Story text */}
      <div className="relative z-10 max-w-4xl mx-auto px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTextIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 1 }}
            className="text-center"
          >
            <p className="text-2xl md:text-4xl text-amber-100/90 font-serif leading-relaxed tracking-wide">
              {storyTexts[currentTextIndex]}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Progress indicator */}
        <div className="flex justify-center gap-2 mt-12">
          {storyTexts.map((_, i) => (
            <motion.div
              key={i}
              className={`w-2 h-2 rounded-full ${i <= currentTextIndex ? "bg-amber-500" : "bg-gray-700"
                }`}
              animate={i === currentTextIndex ? { scale: [1, 1.3, 1] } : {}}
              transition={{ duration: 1, repeat: Infinity }}
            />
          ))}
        </div>
      </div>

      {/* Skip button */}
      <motion.button
        onClick={skipStory}
        className="absolute bottom-8 right-8 px-6 py-2 text-gray-500 text-sm tracking-widest uppercase border border-gray-700/50 rounded-sm hover:text-gray-300 hover:border-gray-500 transition-all duration-300"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        Skip →
      </motion.button>

      {/* Fade to black when complete */}
      <AnimatePresence>
        {isComplete && (
          <motion.div
            className="absolute inset-0 bg-black z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2 }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
