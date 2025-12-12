import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "menu" | "story" | "playing" | "paused" | "game_over" | "victory" | "level_complete";
export type ZombieColorType = "green" | "blue" | "purple" | "gray" | "red";
export type ZombieBehaviorType = "standard" | "tank" | "fast" | "spitter" | "boss";

export interface Zombie {
  id: string;
  position: [number, number, number];
  health: number;
  maxHealth: number;
  isAttacking: boolean;
  isDead: boolean;
  deathTime?: number;
  targetPosition?: [number, number, number];
  colorType: ZombieColorType;
  behaviorType: ZombieBehaviorType;
}

export interface Player {
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  position: [number, number, number];
  isAttacking: boolean;
  attackType: 'light' | 'heavy' | null;
  isBlocking: boolean;
  isDodging: boolean;
  xp: number;
  level: number;
  xpToNextLevel: number;
  weapon: 'sword' | 'axe' | 'spear';
}

export interface Drop {
  id: string;
  position: [number, number, number];
  type: 'health' | 'xp';
  value: number;
}

interface GameState {
  phase: GamePhase;
  player: Player;
  zombies: Zombie[];
  drops: Drop[];
  score: number;
  wave: number;
  killCount: number;
  isDayTime: boolean;

  // Actions
  setPhase: (phase: GamePhase) => void;
  startGame: () => void;
  startStory: () => void;
  skipStory: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  restartGame: () => void;
  gameOver: () => void;
  victory: () => void;
  completeLevel: () => void;
  startNextLevel: () => void;

  // Player actions
  updatePlayerPosition: (position: [number, number, number]) => void;
  playerAttack: (type: 'light' | 'heavy') => void;
  endPlayerAttack: () => void;
  playerBlock: (blocking: boolean) => void;
  playerDodge: () => void;
  endPlayerDodge: () => void;
  damagePlayer: (amount: number) => void;
  healPlayer: (amount: number) => void;
  useStamina: (amount: number) => boolean;
  regenStamina: (amount: number) => void;
  addXp: (amount: number) => void;

  // Drops
  spawnDrop: (drop: Drop) => void;
  collectDrop: (id: string) => void;

  // Zombie actions
  spawnZombie: (zombie: Zombie) => void;
  updateZombiePosition: (id: string, position: [number, number, number]) => void;
  damageZombie: (id: string, damage: number) => void;
  zombieAttack: (id: string, attacking: boolean) => void;
  removeDeadZombies: () => void;

  // Score
  addScore: (points: number) => void;
  incrementKillCount: () => void;
  nextWave: () => void;

  // Environment
  toggleDayNight: () => void;
}

const initialPlayer: Player = {
  health: 100,
  maxHealth: 100,
  stamina: 100,
  maxStamina: 100,
  position: [0, 0, 0],
  isAttacking: false,
  attackType: null,
  isBlocking: false,
  isDodging: false,
  xp: 0,
  level: 1,
  xpToNextLevel: 100,
  weapon: 'sword',
};

export const useGame = create<GameState>()(
  subscribeWithSelector((set, get) => ({
    phase: "menu",
    player: { ...initialPlayer },
    zombies: [],
    drops: [],
    score: 0,
    wave: 1,
    killCount: 0,
    isDayTime: true,

    setPhase: (phase) => set({ phase }),

    startGame: () => {
      set({
        phase: "playing",
        player: { ...initialPlayer },
        zombies: [],
        drops: [],
        score: 0,
        wave: 1,
        killCount: 0,
      });
    },

    startStory: () => set({ phase: "story" }),

    skipStory: () => {
      set({
        phase: "playing",
        player: { ...initialPlayer },
        zombies: [],
        drops: [],
        score: 0,
        wave: 1,
        killCount: 0,
      });
    },

    pauseGame: () => {
      const { phase } = get();
      if (phase === "playing") {
        set({ phase: "paused" });
      }
    },

    resumeGame: () => {
      const { phase } = get();
      if (phase === "paused") {
        set({ phase: "playing" });
      }
    },

    restartGame: () => {
      set({
        phase: "menu",
        player: { ...initialPlayer },
        zombies: [],
        drops: [],
        score: 0,
        wave: 1,
        killCount: 0,
      });
    },

    gameOver: () => set({ phase: "game_over" }),

    victory: () => set({ phase: "victory" }),

    completeLevel: () => set({ phase: "level_complete" }),

    startNextLevel: () => {
      set((state) => {
        // Unlock new weapons based on wave/level
        let newWeapon = state.player.weapon;
        if (state.wave >= 5) newWeapon = 'axe';
        if (state.wave >= 10) newWeapon = 'spear';

        return {
          phase: "playing",
          wave: state.wave + 1,
          player: {
            ...state.player,
            weapon: newWeapon,
            // Heal player slightly on new level
            health: Math.min(state.player.maxHealth, state.player.health + 20)
          }
        };
      });
    },

    // Player actions
    updatePlayerPosition: (position) => {
      set((state) => ({
        player: { ...state.player, position },
      }));
    },

    playerAttack: (type) => {
      set((state) => ({
        player: { ...state.player, isAttacking: true, attackType: type },
      }));
    },

    endPlayerAttack: () => {
      set((state) => ({
        player: { ...state.player, isAttacking: false, attackType: null },
      }));
    },

    playerBlock: (blocking) => {
      set((state) => ({
        player: { ...state.player, isBlocking: blocking },
      }));
    },

    playerDodge: () => {
      set((state) => ({
        player: { ...state.player, isDodging: true },
      }));
    },

    endPlayerDodge: () => {
      set((state) => ({
        player: { ...state.player, isDodging: false },
      }));
    },

    damagePlayer: (amount) => {
      const { player } = get();
      const newHealth = Math.max(0, player.health - amount);
      set((state) => ({
        player: { ...state.player, health: newHealth },
      }));
      if (newHealth <= 0) {
        get().gameOver();
      }
    },

    healPlayer: (amount) => {
      set((state) => ({
        player: {
          ...state.player,
          health: Math.min(state.player.maxHealth, state.player.health + amount),
        },
      }));
    },

    useStamina: (amount) => {
      const { player } = get();
      if (player.stamina >= amount) {
        set((state) => ({
          player: { ...state.player, stamina: state.player.stamina - amount },
        }));
        return true;
      }
      return false;
    },

    regenStamina: (amount) => {
      set((state) => ({
        player: {
          ...state.player,
          stamina: Math.min(state.player.maxStamina, state.player.stamina + amount),
        },
      }));
    },

    addXp: (amount) => {
      set((state) => {
        let { xp, level, xpToNextLevel, maxHealth, maxStamina, health } = state.player;
        xp += amount;

        let leveledUp = false;
        while (xp >= xpToNextLevel) {
          xp -= xpToNextLevel;
          level++;
          xpToNextLevel = Math.floor(xpToNextLevel * 1.5);
          maxHealth += 20;
          maxStamina += 20;
          health = maxHealth; // Full heal on level up
          leveledUp = true;
        }

        if (leveledUp) {
          // Play level up sound or effect here if needed
          console.log(`[GAME] Level Up! Level ${level}`);
        }

        return {
          player: {
            ...state.player,
            xp,
            level,
            xpToNextLevel,
            maxHealth,
            maxStamina,
            health,
          }
        };
      });
    },

    // Drops
    spawnDrop: (drop) => {
      set((state) => ({
        drops: [...state.drops, drop],
      }));
    },

    collectDrop: (id) => {
      const { drops } = get();
      const drop = drops.find(d => d.id === id);
      if (!drop) return;

      if (drop.type === 'health') {
        get().healPlayer(drop.value);
      } else if (drop.type === 'xp') {
        get().addXp(drop.value);
      }

      set((state) => ({
        drops: state.drops.filter(d => d.id !== id),
      }));
    },

    // Zombie actions
    spawnZombie: (zombie) => {
      set((state) => ({
        zombies: [...state.zombies, zombie],
      }));
    },

    updateZombiePosition: (id, position) => {
      set((state) => ({
        zombies: state.zombies.map((z) =>
          z.id === id ? { ...z, position } : z
        ),
      }));
    },

    damageZombie: (id, damage) => {
      console.log(`[GAME] Damaging zombie ${id} for ${damage} damage`);
      set((state) => {
        let hpReward = 0;
        const zombies = state.zombies.map((z) => {
          if (z.id === id && !z.isDead) {
            const newHealth = Math.max(0, z.health - damage);
            console.log(`[GAME] Zombie ${id} health: ${z.health} -> ${newHealth}`);
            if (newHealth <= 0) {
              console.log(`[GAME] Zombie ${id} is now dead!`);

              // Calculate HP reward based on difficulty
              const rewards: Record<ZombieBehaviorType, number> = {
                standard: 5,
                fast: 8,
                spitter: 10,
                tank: 15,
                boss: 50
              };
              hpReward = rewards[z.behaviorType] || 5;

              return { ...z, health: 0, isDead: true, deathTime: Date.now() };
            }
            return { ...z, health: newHealth };
          }
          return z;
        });

        // Apply HP reward if a zombie died
        let newPlayer = state.player;
        if (hpReward > 0) {
          console.log(`[GAME] Player healed for ${hpReward} HP from kill`);
          newPlayer = {
            ...state.player,
            health: Math.min(state.player.maxHealth, state.player.health + hpReward)
          };
        }

        return { zombies, player: newPlayer };
      });
    },

    zombieAttack: (id, attacking) => {
      set((state) => ({
        zombies: state.zombies.map((z) =>
          z.id === id ? { ...z, isAttacking: attacking } : z
        ),
      }));
    },

    removeDeadZombies: () => {
      const now = Date.now();
      set((state) => ({
        zombies: state.zombies.filter(
          (z) => !z.isDead || (z.deathTime && now - z.deathTime < 5000)
        ),
      }));
    },

    // Score
    addScore: (points) => {
      set((state) => ({ score: state.score + points }));
    },

    incrementKillCount: () => {
      set((state) => ({ killCount: state.killCount + 1 }));
    },

    nextWave: () => {
      // Instead of just incrementing wave, trigger level completion
      get().completeLevel();
    },

    toggleDayNight: () => {
      set((state) => ({ isDayTime: !state.isDayTime }));
    },
  }))
);
