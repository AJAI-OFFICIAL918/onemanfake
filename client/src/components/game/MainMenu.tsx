import { useGame } from "@/lib/stores/useGame";
import { motion } from "framer-motion";

export function MainMenu() {
  const { startStory } = useGame();

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden">
      {/* Dark bloody background with animated effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-red-950/80 to-black">
        {/* Blood drip effects */}
        <div className="absolute inset-0 overflow-hidden">
          {Array.from({ length: 15 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 bg-gradient-to-b from-red-800 to-transparent rounded-full"
              style={{
                left: `${(i * 7) + 3}%`,
                height: `${30 + (i % 5) * 20}%`,
              }}
              initial={{ top: "-30%" }}
              animate={{ top: "100%" }}
              transition={{
                duration: 8 + (i % 4) * 2,
                repeat: Infinity,
                delay: i * 0.5,
                ease: "linear",
              }}
            />
          ))}
        </div>

        {/* Fog overlay */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40"
          animate={{ opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 4, repeat: Infinity }}
        />

        {/* Vignette effect */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.8)_70%,rgba(0,0,0,0.95)_100%)]" />
      </div>

      {/* Main content */}
      <div className="relative z-10 text-center px-4">
        {/* Game title with glow effect */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <h1 className="text-6xl md:text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 drop-shadow-[0_0_30px_rgba(245,158,11,0.5)]">
            ONE MAN
          </h1>
          <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-red-400 via-red-600 to-red-800 drop-shadow-[0_0_30px_rgba(220,38,38,0.5)] -mt-2">
            SURVIVAL
          </h1>
        </motion.div>

        {/* Subtitle */}
        <motion.p
          className="text-gray-400 text-lg md:text-xl mt-6 tracking-widest uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
        >
          Face the Undead. Claim Your Glory.
        </motion.p>

        {/* Menu buttons */}
        <motion.div
          className="mt-12 flex flex-col gap-4 items-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
        >
          <motion.button
            onClick={startStory}
            className="group relative px-12 py-4 bg-gradient-to-r from-red-900/80 via-red-800/80 to-red-900/80 border-2 border-red-600/50 rounded-sm text-amber-100 text-xl font-semibold tracking-wider uppercase overflow-hidden transition-all duration-300 hover:border-amber-500/70 hover:shadow-[0_0_30px_rgba(245,158,11,0.3)]"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="relative z-10">Begin Journey</span>
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-amber-600/0 via-amber-600/30 to-amber-600/0"
              initial={{ x: "-100%" }}
              whileHover={{ x: "100%" }}
              transition={{ duration: 0.6 }}
            />
          </motion.button>

          <motion.button
            onClick={startStory}
            className="group px-8 py-3 bg-transparent border border-gray-700/50 rounded-sm text-gray-400 text-sm tracking-wider uppercase transition-all duration-300 hover:border-gray-500 hover:text-gray-200"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Continue
          </motion.button>
        </motion.div>

        {/* Controls hint */}
        <motion.div
          className="mt-16 text-gray-600 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
        >
          <p className="mb-2">CONTROLS</p>
          <div className="flex flex-wrap justify-center gap-4 text-xs text-gray-500">
            <span>WASD - Move</span>
            <span>J - Light Attack</span>
            <span>K - Heavy Attack</span>
            <span>L - Block</span>
            <span>Space - Dodge</span>
          </div>
        </motion.div>
      </div>

      {/* Decorative corner elements */}
      <div className="absolute top-4 left-4 w-16 h-16 border-l-2 border-t-2 border-red-800/30" />
      <div className="absolute top-4 right-4 w-16 h-16 border-r-2 border-t-2 border-red-800/30" />
      <div className="absolute bottom-4 left-4 w-16 h-16 border-l-2 border-b-2 border-red-800/30" />
      <div className="absolute bottom-4 right-4 w-16 h-16 border-r-2 border-b-2 border-red-800/30" />
    </div>
  );
}
