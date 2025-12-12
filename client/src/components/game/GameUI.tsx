import { useGame } from "@/lib/stores/useGame";
import { motion, AnimatePresence } from "framer-motion";

export function GameUI() {
  const { player, score, wave, killCount, phase, isDayTime, pauseGame, resumeGame, restartGame, toggleDayNight } = useGame();

  if (phase !== "playing" && phase !== "paused") return null;

  const healthPercent = (player.health / player.maxHealth) * 100;
  const staminaPercent = (player.stamina / player.maxStamina) * 100;

  return (
    <div className="fixed inset-0 pointer-events-none">
      {/* Top-left: Player stats */}
      <div className="absolute top-4 left-4 pointer-events-auto">
        {/* Health bar */}
        <div className="mb-2">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 bg-red-900 rounded-full flex items-center justify-center border border-red-600">
              <span className="text-red-300 text-xs">❤</span>
            </div>
            <span className="text-amber-100 text-sm font-semibold tracking-wider">HP</span>
          </div>
          <div className="w-64 h-5 bg-black/60 border border-amber-900/50 rounded-sm overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-red-800 via-red-600 to-red-700"
              initial={{ width: "100%" }}
              animate={{ width: `${healthPercent}%` }}
              transition={{ duration: 0.3 }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white text-xs font-bold drop-shadow-lg">
                {Math.round(player.health)} / {player.maxHealth}
              </span>
            </div>
          </div>
        </div>

        {/* Stamina bar */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 bg-green-900 rounded-full flex items-center justify-center border border-green-600">
              <span className="text-green-300 text-xs">⚡</span>
            </div>
            <span className="text-amber-100 text-sm font-semibold tracking-wider">SP</span>
          </div>
          <div className="w-56 h-4 bg-black/60 border border-amber-900/50 rounded-sm overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-green-700 via-green-500 to-green-600"
              initial={{ width: "100%" }}
              animate={{ width: `${staminaPercent}%` }}
              transition={{ duration: 0.2 }}
            />
          </div>
        </div>

        {/* XP bar */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 bg-purple-900 rounded-full flex items-center justify-center border border-purple-600">
              <span className="text-purple-300 text-xs">★</span>
            </div>
            <span className="text-amber-100 text-sm font-semibold tracking-wider">LVL {player.level}</span>
          </div>
          <div className="w-56 h-2 bg-black/60 border border-amber-900/50 rounded-sm overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-700 via-purple-500 to-purple-600"
              initial={{ width: "0%" }}
              animate={{ width: `${(player.xp / player.xpToNextLevel) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <div className="text-xs text-gray-400 mt-1 ml-1">
            {player.xp} / {player.xpToNextLevel} XP
          </div>
        </div>
      </div>

      {/* Top-right: Wave and score info */}
      <div className="absolute top-4 right-4 text-right pointer-events-auto">
        <div className="bg-black/60 border border-amber-900/50 rounded-sm px-4 py-3">
          <div className="text-amber-400 text-lg font-bold tracking-widest mb-1">
            WAVE {wave}
          </div>
          <div className="text-amber-100 text-sm">
            Score: <span className="text-amber-400 font-bold">{score.toLocaleString()}</span>
          </div>
          <div className="text-gray-400 text-xs mt-1">
            Kills: {killCount}
          </div>
        </div>

        {/* Pause button */}
        <button
          onClick={pauseGame}
          className="mt-2 px-4 py-2 bg-black/60 border border-amber-900/50 rounded-sm text-amber-100 text-sm hover:bg-amber-900/30 transition-colors"
        >
          ⏸ PAUSE
        </button>

        {/* Day/Night toggle button */}
        <button
          onClick={toggleDayNight}
          className="mt-2 px-4 py-2 bg-black/60 border border-amber-900/50 rounded-sm text-amber-100 text-sm hover:bg-amber-900/30 transition-colors"
        >
          {isDayTime ? "🌙 NIGHT" : "☀️ DAY"}
        </button>
      </div>

      {/* Bottom-left: Controls hint */}
      <div className="absolute bottom-4 left-4 bg-black/40 border border-gray-700/30 rounded-sm px-4 py-2">
        <div className="flex gap-4 text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 bg-gray-800 rounded text-gray-300 font-mono">WASD</kbd>
            <span>Move</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 bg-gray-800 rounded text-gray-300 font-mono">J</kbd>
            <span>Light</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 bg-gray-800 rounded text-gray-300 font-mono">K</kbd>
            <span>Heavy</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 bg-gray-800 rounded text-gray-300 font-mono">L</kbd>
            <span>Block</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 bg-gray-800 rounded text-gray-300 font-mono">Space</kbd>
            <span>Dodge</span>
          </div>
        </div>
      </div>

      {/* Bottom-center: Quick slots (Elden Ring style) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {/* Equipped weapon */}
        <div className="w-16 h-16 bg-black/60 border-2 border-amber-800/60 rounded-sm flex items-center justify-center">
          <div className="text-amber-100 text-2xl">⚔</div>
        </div>
        {/* Items/spells slots */}
        {[1, 2, 3, 4].map((slot) => (
          <div
            key={slot}
            className="w-12 h-12 bg-black/40 border border-gray-700/50 rounded-sm flex items-center justify-center"
          >
            <span className="text-gray-600 text-xs">{slot}</span>
          </div>
        ))}
      </div>

      {/* Attack indicator */}
      <AnimatePresence>
        {player.isAttacking && (
          <motion.div
            className="absolute bottom-32 left-1/2 -translate-x-1/2"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
          >
            <div className={`px-4 py-2 rounded-sm font-bold text-lg tracking-widest ${player.attackType === 'heavy'
                ? 'bg-orange-900/80 text-orange-300 border border-orange-600'
                : 'bg-amber-900/80 text-amber-300 border border-amber-600'
              }`}>
              {player.attackType === 'heavy' ? '⚔ HEAVY ATTACK' : '⚔ LIGHT ATTACK'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Block indicator */}
      <AnimatePresence>
        {player.isBlocking && (
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            <div className="w-24 h-24 border-4 border-blue-400/60 rounded-full flex items-center justify-center">
              <span className="text-blue-300 text-3xl">🛡</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pause menu overlay */}
      <AnimatePresence>
        {phase === "paused" && (
          <motion.div
            className="absolute inset-0 bg-black/70 flex items-center justify-center pointer-events-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="bg-gradient-to-b from-gray-900/95 to-black/95 border border-amber-900/50 rounded-sm px-12 py-8 text-center">
              <h2 className="text-3xl text-amber-400 font-bold tracking-widest mb-8">PAUSED</h2>

              <div className="flex flex-col gap-4">
                <button
                  onClick={resumeGame}
                  className="px-8 py-3 bg-amber-900/60 border border-amber-700 rounded-sm text-amber-100 text-lg font-semibold tracking-wider hover:bg-amber-800/60 transition-colors"
                >
                  RESUME
                </button>
                <button
                  onClick={restartGame}
                  className="px-8 py-3 bg-red-900/60 border border-red-700 rounded-sm text-red-100 text-lg font-semibold tracking-wider hover:bg-red-800/60 transition-colors"
                >
                  QUIT TO MENU
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
