import { useGame } from "@/lib/stores/useGame";
import { motion } from "framer-motion";

export function LevelTransition() {
    const { wave, player, startNextLevel } = useGame();

    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 text-white">
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="text-center"
            >
                <h1 className="text-6xl font-bold text-amber-500 mb-4 font-serif tracking-widest">
                    LEVEL COMPLETE
                </h1>
                <p className="text-2xl text-gray-300 mb-8">
                    Wave {wave} Cleared
                </p>

                <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700 mb-8 max-w-md mx-auto">
                    <div className="flex justify-between mb-2">
                        <span className="text-gray-400">Current Level</span>
                        <span className="text-amber-400 font-bold">{player.level}</span>
                    </div>
                    <div className="flex justify-between mb-2">
                        <span className="text-gray-400">XP Gained</span>
                        <span className="text-purple-400 font-bold">{player.xp}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">Weapon</span>
                        <span className="text-red-400 font-bold uppercase">{player.weapon}</span>
                    </div>
                </div>

                {/* Weapon Unlock Notification */}
                {wave === 4 && (
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="mb-8 p-4 bg-red-900/30 border border-red-500/50 rounded text-red-200"
                    >
                        <p className="font-bold">NEW WEAPON UNLOCKED: BATTLE AXE</p>
                        <p className="text-sm">Higher damage, slower speed</p>
                    </motion.div>
                )}

                {wave === 9 && (
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="mb-8 p-4 bg-blue-900/30 border border-blue-500/50 rounded text-blue-200"
                    >
                        <p className="font-bold">NEW WEAPON UNLOCKED: SPEAR</p>
                        <p className="text-sm">Long range, piercing attacks</p>
                    </motion.div>
                )}

                <button
                    onClick={startNextLevel}
                    className="px-8 py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded transition-colors text-lg tracking-wide shadow-lg shadow-amber-900/20"
                >
                    CONTINUE JOURNEY
                </button>
            </motion.div>
        </div>
    );
}
