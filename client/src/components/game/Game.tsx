import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import { useGame } from "@/lib/stores/useGame";
import { DynamicLighting } from "./DynamicLighting";
import { Terrain } from "./Terrain";
import { Player } from "./Player";
import { ZombieSpawner } from "./ZombieSpawner";
import { Environment } from "./Environment";
import { Camera } from "./Camera";
import { PostProcessing } from "./PostProcessing";
import { GameUI } from "./GameUI";
import { MainMenu } from "./MainMenu";
import { StoryNarration } from "./StoryNarration";
import { GameOverScreen } from "./GameOverScreen";
import { SoundManager } from "./SoundManager";
import { Drop } from "./Drop";
import { LevelTransition } from "./LevelTransition";

// Define control keys for the game
const controls = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "backward", keys: ["KeyS", "ArrowDown"] },
  { name: "left", keys: ["KeyA", "ArrowLeft"] },
  { name: "right", keys: ["KeyD", "ArrowRight"] },
  { name: "lightAttack", keys: ["KeyJ"] },
  { name: "heavyAttack", keys: ["KeyK"] },
  { name: "block", keys: ["KeyL"] },
  { name: "dodge", keys: ["Space"] },
];

export function Game() {
  const phase = useGame((state) => state.phase);
  const isDayTime = useGame((state) => state.isDayTime);
  const drops = useGame((state) => state.drops);

  return (
    <KeyboardControls map={controls}>
      <div className="w-full h-full relative">
        {/* Menu screen */}
        {phase === "menu" && <MainMenu />}

        {/* Story narration */}
        {phase === "story" && <StoryNarration />}

        {/* Level Transition */}
        {phase === "level_complete" && <LevelTransition />}

        {/* Main game canvas */}
        {(phase === "playing" || phase === "paused") && (
          <>
            <Canvas
              shadows
              camera={{
                position: [0, 12, 18],
                fov: 50,
                near: 0.1,
                far: 500,
              }}
              gl={{
                antialias: true,
                powerPreference: "high-performance",
              }}
              style={{ background: (phase === "playing" || phase === "paused") && !isDayTime ? "#0a0a1a" : "#b8c4a8" }}
            >
              {/* Fog for atmospheric depth - matches Elden Ring misty look */}
              <fog attach="fog" args={["#c4b896", 30, 150]} />

              {/* Dynamic lighting - day/night cycle */}
              <DynamicLighting />

              <Suspense fallback={null}>
                {/* Environment (sky, trees, rocks, fog) */}
                <Environment />

                {/* Terrain */}
                <Terrain />

                {/* Player character */}
                <Player />

                {/* Zombie enemies */}
                <ZombieSpawner />

                {/* Drops */}
                {drops.map((drop) => (
                  <Drop key={drop.id} drop={drop} />
                ))}

                {/* Camera controller */}
                <Camera />

                {/* Post-processing effects - temporarily disabled due to WebGL errors */}
                {/* <PostProcessing /> */}
              </Suspense>
            </Canvas>

            {/* Game UI overlay */}
            <GameUI />
          </>
        )}

        {/* Game over / Victory screen */}
        {(phase === "game_over" || phase === "victory") && (
          <>
            <Canvas
              shadows
              camera={{
                position: [0, 12, 18],
                fov: 50,
                near: 0.1,
                far: 500,
              }}
              gl={{
                antialias: true,
              }}
              style={{ background: "#1a1a1a" }}
            >
              <fog attach="fog" args={["#1a1a1a", 10, 50]} />
              <ambientLight intensity={0.2} />
              <Suspense fallback={null}>
                <Terrain />
                <Environment />
              </Suspense>
            </Canvas>
            <GameOverScreen />
          </>
        )}

        {/* Sound manager */}
        <SoundManager />
      </div>
    </KeyboardControls>
  );
}
