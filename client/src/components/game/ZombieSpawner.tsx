import { useEffect, useRef, useCallback } from "react";
import { useGame, Zombie as ZombieType } from "@/lib/stores/useGame";
import { Zombie } from "./Zombie";

const SPAWN_INTERVAL = 3000;
const MAX_ZOMBIES = 10;
const SPAWN_RADIUS = 25;
const MIN_SPAWN_DISTANCE = 10;
const CLEANUP_INTERVAL = 3000;

export function ZombieSpawner() {
  const {
    zombies,
    spawnZombie,
    removeDeadZombies,
    player,
    wave,
    nextWave,
    phase,
  } = useGame();

  const spawnIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const cleanupIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const zombiesSpawnedThisWave = useRef(0);
  const lastWave = useRef(wave);

  // Calculate zombies per wave
  const getZombiesPerWave = useCallback((waveNum: number) => {
    // Level 1 (Wave 1): Fewer zombies (3)
    if (waveNum === 1) return 3;
    // Gradual increase: 5, 7, 9, etc.
    return 3 + (waveNum - 1) * 2;
  }, []);

  // Cleanup all intervals
  const clearAllIntervals = useCallback(() => {
    if (spawnIntervalRef.current) {
      clearInterval(spawnIntervalRef.current);
      spawnIntervalRef.current = null;
    }
    if (cleanupIntervalRef.current) {
      clearInterval(cleanupIntervalRef.current);
      cleanupIntervalRef.current = null;
    }
  }, []);

  // Reset wave counter when wave changes
  useEffect(() => {
    if (wave !== lastWave.current) {
      console.log(`[SPAWNER] Wave changed from ${lastWave.current} to ${wave}`);
      zombiesSpawnedThisWave.current = 0;
      lastWave.current = wave;
    }
  }, [wave]);

  // Main spawning effect
  useEffect(() => {
    // Cleanup function for when phase changes or unmount
    const cleanup = () => {
      clearAllIntervals();
    };

    // Only run when playing
    if (phase !== "playing") {
      cleanup();
      return cleanup;
    }

    const zombiesPerWave = getZombiesPerWave(wave);
    console.log(`[SPAWNER] Starting wave ${wave}, spawning ${zombiesPerWave} zombies`);

    const spawnNewZombie = () => {
      // Get current state directly
      const currentZombies = useGame.getState().zombies;
      const currentPlayer = useGame.getState().player;
      const currentPhase = useGame.getState().phase;

      // Don't spawn if not playing
      if (currentPhase !== "playing") {
        return;
      }

      const aliveZombies = currentZombies.filter((z) => !z.isDead);

      if (aliveZombies.length >= MAX_ZOMBIES) {
        return;
      }

      if (zombiesSpawnedThisWave.current >= zombiesPerWave) {
        // Check if all zombies are dead to advance wave
        if (aliveZombies.length === 0) {
          console.log(`[SPAWNER] Wave ${wave} complete! Starting next wave.`);
          nextWave();
        }
        return;
      }

      // Calculate spawn position around player
      const angle = Math.random() * Math.PI * 2;
      const distance = MIN_SPAWN_DISTANCE + Math.random() * (SPAWN_RADIUS - MIN_SPAWN_DISTANCE);

      const spawnX = currentPlayer.position[0] + Math.cos(angle) * distance;
      const spawnZ = currentPlayer.position[2] + Math.sin(angle) * distance;

      // Randomly pick zombie color and behavior
      const colorTypes: Array<"green" | "blue" | "purple" | "gray" | "red"> = ["green", "blue", "purple", "gray"];

      let behaviorType: "standard" | "tank" | "fast" | "spitter" | "boss" = "standard";
      let randomColor = colorTypes[Math.floor(Math.random() * colorTypes.length)];

      // Boss spawn logic - every 5th wave, 1 boss per wave (spawned last)
      const isBossWave = wave % 5 === 0;
      const isLastZombie = zombiesSpawnedThisWave.current === zombiesPerWave - 1;

      if (isBossWave && isLastZombie) {
        behaviorType = "boss";
        randomColor = "red"; // Boss color
      } else {
        // Distribute zombie behaviors: 60% standard, 20% fast, 15% tank, 5% spitter
        const rand = Math.random();
        if (rand < 0.05) behaviorType = "spitter";
        else if (rand < 0.2) behaviorType = "tank";
        else if (rand < 0.4) behaviorType = "fast";
        else behaviorType = "standard";
      }

      // Different health based on behavior - REDUCED DIFFICULTY
      const healthMultipliers = { standard: 1, tank: 2, fast: 0.6, spitter: 0.8, boss: 10 };
      // Reduced base health for level 1, then scale up
      // Level 1: 30 HP, Level 2: 40 HP, Level 3: 50 HP...
      const baseHealth = 20 + wave * 10;
      const finalHealth = baseHealth * healthMultipliers[behaviorType];

      const newZombie: ZombieType = {
        id: `zombie-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        position: [spawnX, 0, spawnZ],
        health: finalHealth,
        maxHealth: finalHealth,
        isAttacking: false,
        isDead: false,
        colorType: randomColor as any,
        behaviorType: behaviorType,
      };

      console.log(`[SPAWNER] Spawning zombie ${newZombie.id} (${behaviorType}) at (${spawnX.toFixed(2)}, ${spawnZ.toFixed(2)})`);
      spawnZombie(newZombie);
      zombiesSpawnedThisWave.current++;
    };

    // Initial spawn with staggered timing
    const initialSpawnTimeouts: NodeJS.Timeout[] = [];
    for (let i = 0; i < 3; i++) {
      const timeout = setTimeout(() => spawnNewZombie(), i * 500);
      initialSpawnTimeouts.push(timeout);
    }

    // Continuous spawning
    spawnIntervalRef.current = setInterval(spawnNewZombie, SPAWN_INTERVAL);

    // Cleanup dead zombies periodically - always run
    cleanupIntervalRef.current = setInterval(() => {
      removeDeadZombies();
    }, CLEANUP_INTERVAL);

    return () => {
      initialSpawnTimeouts.forEach(clearTimeout);
      cleanup();
    };
  }, [phase, wave, nextWave, spawnZombie, removeDeadZombies, getZombiesPerWave, clearAllIntervals]);

  return (
    <group>
      {zombies.map((zombie) => (
        <Zombie key={zombie.id} zombie={zombie} />
      ))}
    </group>
  );
}
