import { useGame } from "@/lib/stores/useGame";
import { motion } from "framer-motion";

export function GameOverScreen() {
  const { phase, score, wave, killCount, restartGame, startGame } = useGame();

  if (phase !== "game_over" && phase !== "victory") return null;

  const isVictory = phase === "victory";

  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center bg-black/80"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Blood drip effects for game over */}
      {!isVictory && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 10 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 bg-gradient-to-b from-red-800 to-transparent rounded-full"
              style={{
                left: `${(i * 10) + 5}%`,
                height: `${40 + (i % 4) * 15}%`,
              }}
              initial={{ top: "-40%" }}
              animate={{ top: "100%" }}
              transition={{
                duration: 6 + (i % 3) * 2,
                repeat: Infinity,
                delay: i * 0.3,
                ease: "linear",
              }}
            />
          ))}
        </div>
      )}

      {/* Victory particles */}
      {isVictory && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 30 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-amber-400 rounded-full"
              style={{
                left: `${(i * 3.3)}%`,
              }}
              initial={{ 
                top: "100%",
                opacity: 0,
              }}
              animate={{ 
                top: "-10%",
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: 4 + (i % 3),
                repeat: Infinity,
                delay: i * 0.2,
                ease: "easeOut",
              }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 text-center px-8">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          {isVictory ? (
            <>
              <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 drop-shadow-[0_0_30px_rgba(245,158,11,0.5)]">
                VICTORY
              </h1>
              <p className="text-amber-200 text-xl mt-4 tracking-widest">
                The Undead have been vanquished!
              </p>
            </>
          ) : (
            <>
              <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-red-400 via-red-600 to-red-900 drop-shadow-[0_0_30px_rgba(220,38,38,0.5)]">
                YOU DIED
              </h1>
              <p className="text-gray-400 text-xl mt-4 tracking-widest">
                The darkness claims another soul...
              </p>
            </>
          )}
        </motion.div>

        {/* Stats */}
        <motion.div
          className="mt-12 bg-black/60 border border-amber-900/30 rounded-sm px-8 py-6"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          <h3 className="text-amber-400 text-lg tracking-widest mb-4">FINAL RESULTS</h3>
          
          <div className="grid grid-cols-3 gap-8">
            <div>
              <p className="text-gray-500 text-sm uppercase tracking-wider">Score</p>
              <p className="text-amber-100 text-3xl font-bold">{score.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm uppercase tracking-wider">Wave</p>
              <p className="text-amber-100 text-3xl font-bold">{wave}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm uppercase tracking-wider">Kills</p>
              <p className="text-amber-100 text-3xl font-bold">{killCount}</p>
            </div>
          </div>
        </motion.div>

        {/* Buttons */}
        <motion.div
          className="mt-10 flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.5 }}
        >
          <motion.button
            onClick={startGame}
            className="group relative px-12 py-4 bg-gradient-to-r from-amber-900/80 via-amber-800/80 to-amber-900/80 border-2 border-amber-600/50 rounded-sm text-amber-100 text-xl font-semibold tracking-wider uppercase overflow-hidden transition-all duration-300 hover:border-amber-500/70 hover:shadow-[0_0_30px_rgba(245,158,11,0.3)]"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="relative z-10">TRY AGAIN</span>
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-amber-600/0 via-amber-600/30 to-amber-600/0"
              initial={{ x: "-100%" }}
              whileHover={{ x: "100%" }}
              transition={{ duration: 0.6 }}
            />
          </motion.button>

          <button
            onClick={restartGame}
            className="px-8 py-3 bg-transparent border border-gray-700/50 rounded-sm text-gray-400 text-sm tracking-wider uppercase transition-all duration-300 hover:border-gray-500 hover:text-gray-200"
          >
            RETURN TO MENU
          </button>
        </motion.div>
      </div>

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.7)_70%,rgba(0,0,0,0.9)_100%)]" />
    </motion.div>
  );
}
