# Elden Survival - Elden Ring-Inspired Zombie Survival Game

## Overview
A 3D action survival game inspired by Elden Ring aesthetics, built with React Three Fiber. Players fight waves of zombie enemies in a bright, atmospheric medieval fantasy world.

## Current State
The game is fully functional with:
- Main menu with dark bloody theme
- Story narration sequence with animated background
- 3D gameplay with bright daytime Elden Ring-style lighting
- Player combat system (light/heavy attacks, blocking, dodging)
- Zombie enemies with damage system and death animations
- Wave-based spawning system
- Game UI (health, stamina, score, wave indicator)
- Post-processing effects (bloom, vignette)

## Project Architecture

### Frontend (client/)
- **React Three Fiber** - 3D rendering engine
- **Zustand** - State management for game state
- **Framer Motion** - UI animations
- **TailwindCSS** - Styling

### Key Components
```
client/src/
├── components/game/
│   ├── Game.tsx           # Main game orchestrator
│   ├── MainMenu.tsx       # Dark bloody themed menu
│   ├── StoryNarration.tsx # Story sequence with video support
│   ├── Player.tsx         # Player character with combat
│   ├── Zombie.tsx         # Enemy with AI and death animations
│   ├── ZombieSpawner.tsx  # Wave-based enemy spawning
│   ├── Terrain.tsx        # Ground plane with textures
│   ├── Environment.tsx    # Sky, trees, rocks, fog
│   ├── Lighting.tsx       # Elden Ring-style daylight
│   ├── Camera.tsx         # Follow camera
│   ├── GameUI.tsx         # Health, stamina, controls
│   ├── GameOverScreen.tsx # Death/victory screen
│   ├── PostProcessing.tsx # Bloom, vignette effects
│   └── SoundManager.tsx   # Audio management
├── lib/stores/
│   ├── useGame.tsx        # Game state (player, zombies, phase)
│   └── useAudio.tsx       # Audio state
```

### Backend (server/)
- **Express** - HTTP server
- **Vite** - Development server with HMR

## Game Controls
- **WASD** - Movement
- **J** - Light Attack (15 stamina)
- **K** - Heavy Attack (30 stamina)
- **L** - Block (reduces damage)
- **Space** - Dodge (25 stamina)

## Game Mechanics
- **Stamina System**: Actions consume stamina, regenerates when idle
- **Combat**: Attacks hit zombies in front arc with distance check
- **Waves**: Progressive difficulty with more zombies per wave
- **Death**: Zombies have death animations with blood effects

## Recent Changes (Nov 30, 2025)
- Fixed zombie damage system - zombies now properly take damage and die
- Added stamina gating - attacks/dodges require sufficient stamina
- Improved hit detection - tracks hits per attack to prevent multi-hit
- Optimized post-processing - reduced bloom/DOF for brighter daylight
- Fixed particle randomness - pre-calculated in useMemo hooks
- Added story narration with video support and particle effects
- Improved zombie spawner cleanup logic

## User Preferences
- Bright daytime environment (not night theme)
- Dark bloody theme only for menu/story screens
- Elden Ring visual aesthetic
- Realistic combat animations
