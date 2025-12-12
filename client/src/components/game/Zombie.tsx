import { useRef, useEffect, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGame, Zombie as ZombieType } from "@/lib/stores/useGame";

interface ZombieProps {
  zombie: ZombieType;
}

const ATTACK_DURATION = 0.6;

// Color schemes for different zombie types
const getZombieColors = (type: string) => {
  const colorSchemes: Record<string, { body: string; head: string; eyes: string; decay: string; cloth: string; hand: string }> = {
    green: { body: "#3d7d3f", head: "#4a9d4e", eyes: "#ffff00", decay: "#2a5a2d", cloth: "#2d4a2f", hand: "#3a6a3d" },
    blue: { body: "#2d5d7d", head: "#3d7d9e", eyes: "#00ffff", decay: "#1a3a5a", cloth: "#1d3a4f", hand: "#2a5a7d" },
    purple: { body: "#5d3d7d", head: "#7d4d9e", eyes: "#ff00ff", decay: "#3a2a5a", cloth: "#4d3a5f", hand: "#5a3a7d" },
    gray: { body: "#5a5a5a", head: "#6a6a6a", eyes: "#ffffff", decay: "#3a3a3a", cloth: "#4a4a4a", hand: "#555555" },
    red: { body: "#8b0000", head: "#a00000", eyes: "#ff0000", decay: "#4a0000", cloth: "#2a0000", hand: "#5a0000" },
  };
  return colorSchemes[type] || colorSchemes.green;
};

// Behavior-based stats
const getBehaviorStats = (type: string) => {
  const stats: Record<string, { speed: number; range: number; damage: number; cooldown: number; scale: number }> = {
    standard: { speed: 3.2, range: 2, damage: 15, cooldown: 1.5, scale: 1 },
    tank: { speed: 1.8, range: 2.2, damage: 25, cooldown: 2, scale: 1.3 },
    fast: { speed: 5.5, range: 1.5, damage: 10, cooldown: 0.8, scale: 0.85 },
    spitter: { speed: 2.8, range: 5, damage: 12, cooldown: 2.5, scale: 0.9 },
    boss: { speed: 2.5, range: 3, damage: 40, cooldown: 2, scale: 2.5 },
  };
  return stats[type] || stats.standard;
};

export function Zombie({ zombie }: ZombieProps) {
  const colors = getZombieColors(zombie.colorType);
  const stats = getBehaviorStats(zombie.behaviorType);
  const groupRef = useRef<THREE.Group>(null);
  const attackCooldownRef = useRef(0);
  const attackDurationRef = useRef(0);
  const isAttackingRef = useRef(false);
  const [animationPhase, setAnimationPhase] = useState(0);
  const deathAnimationRef = useRef(0);
  const [deathProgress, setDeathProgress] = useState(0);

  const {
    phase,
    player,
    updateZombiePosition,
    zombieAttack,
    damagePlayer,
    spawnDrop
  } = useGame();

  // Calculate these BEFORE useFrame to avoid undefined errors
  const opacity = zombie.isDead ? 1 - deathProgress : 1;
  const healthPercent = zombie.health / zombie.maxHealth;

  const deathParticles = useMemo(() => {
    return Array.from({ length: 20 }).map((_, i) => ({
      x: (Math.sin(i * 2.5) * 0.5 + (i % 3 - 1) * 0.3) * 3,
      y: (i / 20) * 2,
      z: (Math.cos(i * 2.5) * 0.5 + ((i + 1) % 3 - 1) * 0.3) * 3,
      scale: 0.05 + (i % 5) * 0.02,
      color: i % 2 === 0 ? "#8b0000" : "#4a0000",
    }));
  }, []);

  useEffect(() => {
    console.log(`[ZOMBIE] Zombie ${zombie.id} spawned at`, zombie.position);
    return () => {
      zombieAttack(zombie.id, false);
    };
  }, [zombie.id]);

  useEffect(() => {
    if (zombie.isDead) {
      console.log(`[ZOMBIE] Zombie ${zombie.id} death animation started`);
      console.log(`[ZOMBIE] Zombie ${zombie.id} death animation started`);
      deathAnimationRef.current = 0;

      // Spawn drop on death (20% chance for health, 100% for boss)
      const isBoss = zombie.behaviorType === 'boss';
      const dropChance = isBoss ? 1.0 : 0.2;

      if (Math.random() < dropChance) {
        const dropType = Math.random() > 0.5 ? 'health' : 'xp';
        // Boss always drops big health or big XP
        const value = isBoss
          ? (dropType === 'health' ? 50 : 500)
          : (dropType === 'health' ? 20 : 50);

        spawnDrop({
          id: `drop-${Date.now()}`,
          position: [zombie.position[0], 0.5, zombie.position[2]],
          type: dropType,
          value: value
        });
      }
    }
  }, [zombie.isDead, zombie.id]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (phase !== "playing") return;

    setAnimationPhase((prev) => prev + delta * 3);

    if (zombie.isDead) {
      deathAnimationRef.current = Math.min(1, deathAnimationRef.current + delta * 0.5);
      setDeathProgress(deathAnimationRef.current);

      groupRef.current.rotation.x = deathAnimationRef.current * (Math.PI / 2);
      groupRef.current.position.y = 0.5 - deathAnimationRef.current * 0.5;
      return;
    }

    if (attackCooldownRef.current > 0) {
      attackCooldownRef.current = Math.max(0, attackCooldownRef.current - delta);
    }

    if (isAttackingRef.current) {
      attackDurationRef.current -= delta;
      if (attackDurationRef.current <= 0) {
        isAttackingRef.current = false;
        zombieAttack(zombie.id, false);
      }
    }

    const playerPos = new THREE.Vector3(...player.position);
    const zombiePos = groupRef.current.position;
    const direction = new THREE.Vector3().subVectors(playerPos, zombiePos);
    const distance = direction.length();

    if (distance > 0.1) {
      const targetRotation = Math.atan2(direction.x, direction.z);
      groupRef.current.rotation.y = targetRotation;
    }

    if (distance > stats.range) {
      direction.normalize();
      // Injured zombies move slower
      const injuryFactor = healthPercent < 0.5 ? 0.6 : (healthPercent < 0.75 ? 0.8 : 1);
      const moveAmount = stats.speed * delta * injuryFactor;
      groupRef.current.position.x += direction.x * moveAmount;
      groupRef.current.position.z += direction.z * moveAmount;

      // Injured zombies have jerky walk animation
      const walkIntensity = healthPercent < 0.5 ? 4 : 3.5;
      groupRef.current.position.y = 0.5 + Math.sin(animationPhase * walkIntensity) * (healthPercent < 0.5 ? 0.15 : 0.08);

      // Injured zombies lean more (stumbling)
      const leanAmount = healthPercent < 0.5 ? 0.25 : 0.1;
      groupRef.current.rotation.x = Math.sin(animationPhase * 1.5) * leanAmount;

      // Injured zombies twitch
      if (healthPercent < 0.5) {
        groupRef.current.rotation.z = Math.sin(animationPhase * 5) * 0.08;
      }

      if (isAttackingRef.current) {
        isAttackingRef.current = false;
        zombieAttack(zombie.id, false);
      }
    } else {
      if (attackCooldownRef.current <= 0 && !isAttackingRef.current && !player.isDodging) {
        console.log(`[ZOMBIE] Zombie ${zombie.id} (${zombie.behaviorType}) attacking player!`);
        isAttackingRef.current = true;
        attackDurationRef.current = ATTACK_DURATION;
        zombieAttack(zombie.id, true);

        const actualDamage = player.isBlocking ? stats.damage * 0.3 : stats.damage;
        damagePlayer(actualDamage);

        attackCooldownRef.current = stats.cooldown;
      }
    }

    updateZombiePosition(zombie.id, [
      groupRef.current.position.x,
      groupRef.current.position.y,
      groupRef.current.position.z,
    ]);
  });

  return (
    <group
      ref={groupRef}
      position={[zombie.position[0], 0.5, zombie.position[2]]}
    >
      {/* Main body - cartoony zombie with type-based color and size */}
      <mesh castShadow>
        <capsuleGeometry args={[0.38 * stats.scale, 0.85 * stats.scale, 8, 16]} />
        <meshStandardMaterial
          color={colors.body}
          roughness={0.8}
          metalness={0.1}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* Tattered clothing */}
      <mesh position={[0, -0.15, 0.18]} castShadow>
        <boxGeometry args={[0.65, 0.7, 0.12]} />
        <meshStandardMaterial
          color={colors.cloth}
          roughness={1}
          metalness={0}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* Head - larger cartoony proportions - scales with behavior */}
      <mesh position={[0, 0.8 * stats.scale, 0]} castShadow>
        <sphereGeometry args={[0.28 * stats.scale, 16, 16]} />
        <meshStandardMaterial
          color={colors.head}
          roughness={0.85}
          metalness={0.05}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* Mouth - skeletal grin */}
      <mesh position={[0, 0.65, 0.25]}>
        <boxGeometry args={[0.2, 0.08, 0.05]} />
        <meshBasicMaterial color="#1a1a1a" />
      </mesh>

      {/* Teeth */}
      {[0, 0.08, -0.08].map((x, i) => (
        <mesh key={i} position={[x, 0.62, 0.27]}>
          <sphereGeometry args={[0.025, 4, 4]} />
          <meshBasicMaterial color="#f0f0f0" />
        </mesh>
      ))}

      {/* Large left eye - GLOWING (type-colored) */}
      <mesh position={[0.1, 0.88, 0.24]}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshStandardMaterial
          color={colors.eyes}
          emissive={colors.eyes}
          emissiveIntensity={0.6}
        />
      </mesh>
      {/* Left eye pupil - animated */}
      <mesh position={[0.12, 0.88, 0.3]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Large right eye - GLOWING (type-colored) */}
      <mesh position={[-0.1, 0.88, 0.24]}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshStandardMaterial
          color={colors.eyes}
          emissive={colors.eyes}
          emissiveIntensity={0.6}
        />
      </mesh>
      {/* Right eye pupil - animated */}
      <mesh position={[-0.12, 0.88, 0.3]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Decay spots on head */}
      <mesh position={[0.15, 0.92, 0.1]}>
        <sphereGeometry args={[0.04, 6, 6]} />
        <meshBasicMaterial color={colors.decay} />
      </mesh>
      <mesh position={[-0.2, 0.82, 0.12]}>
        <sphereGeometry args={[0.035, 6, 6]} />
        <meshBasicMaterial color={colors.decay} />
      </mesh>

      {/* Left arm - more expressive */}
      <mesh
        position={[0.48, 0.25, zombie.isAttacking ? -0.6 : Math.sin(animationPhase * 0.7) * 0.15]}
        rotation={[zombie.isAttacking ? -Math.PI / 1.8 : Math.sin(animationPhase * 0.8) * 0.25, 0, 0.4]}
        castShadow
      >
        <capsuleGeometry args={[0.09, 0.55, 4, 8]} />
        <meshStandardMaterial
          color={colors.body}
          roughness={0.85}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* Right arm - more expressive */}
      <mesh
        position={[-0.48, 0.25, zombie.isAttacking ? -0.6 : Math.sin(animationPhase * 0.7 + Math.PI) * 0.15]}
        rotation={[zombie.isAttacking ? -Math.PI / 1.8 : Math.sin(animationPhase * 0.8 + Math.PI) * 0.25, 0, -0.4]}
        castShadow
      >
        <capsuleGeometry args={[0.09, 0.55, 4, 8]} />
        <meshStandardMaterial
          color={colors.body}
          roughness={0.85}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* Left hand - rotting */}
      <mesh
        position={[0.55, zombie.isAttacking ? -0.25 : -0.05, zombie.isAttacking ? -0.65 : 0.15]}
        castShadow
      >
        <boxGeometry args={[0.12, 0.15, 0.12]} />
        <meshStandardMaterial
          color={colors.hand}
          roughness={0.8}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* Right hand - rotting */}
      <mesh
        position={[-0.55, zombie.isAttacking ? -0.25 : -0.05, zombie.isAttacking ? -0.65 : 0.15]}
        castShadow
      >
        <boxGeometry args={[0.12, 0.15, 0.12]} />
        <meshStandardMaterial
          color={colors.hand}
          roughness={0.8}
          transparent
          opacity={opacity}
        />
      </mesh>

      {!zombie.isDead && (
        <group position={[0, 1.4, 0]}>
          <mesh>
            <planeGeometry args={[0.8, 0.08]} />
            <meshBasicMaterial color="#333333" transparent opacity={0.8} />
          </mesh>
          <mesh position={[(healthPercent - 1) * 0.4, 0, 0.01]}>
            <planeGeometry args={[0.78 * healthPercent, 0.06]} />
            <meshBasicMaterial
              color={healthPercent > 0.5 ? "#00ff00" : healthPercent > 0.25 ? "#ffff00" : "#ff0000"}
            />
          </mesh>
        </group>
      )}

      {zombie.isAttacking && !zombie.isDead && (
        <>
          <mesh position={[0, 0.5, -0.8]}>
            <sphereGeometry args={[0.3, 8, 8]} />
            <meshBasicMaterial
              color="#ff4400"
              transparent
              opacity={0.5}
            />
          </mesh>

          {/* Injured zombie attack shows blood */}
          {healthPercent < 0.5 && (
            <mesh position={[0, 0.3, -0.9]}>
              <sphereGeometry args={[0.2, 6, 6]} />
              <meshBasicMaterial
                color="#8b0000"
                transparent
                opacity={0.7}
              />
            </mesh>
          )}
        </>
      )}

      {zombie.isDead && deathProgress < 1 && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, 0]}>
            <circleGeometry args={[0.5 + deathProgress * 0.5, 16]} />
            <meshBasicMaterial
              color="#8b0000"
              transparent
              opacity={(1 - deathProgress) * 0.7}
            />
          </mesh>

          {deathParticles.map((particle, i) => (
            <mesh
              key={i}
              position={[
                particle.x * deathProgress,
                particle.y * (1 - deathProgress * 0.5),
                particle.z * deathProgress,
              ]}
            >
              <sphereGeometry args={[particle.scale, 6, 6]} />
              <meshBasicMaterial
                color={particle.color}
                transparent
                opacity={(1 - deathProgress)}
              />
            </mesh>
          ))}

          <mesh position={[0, deathProgress * 2, 0]}>
            <sphereGeometry args={[0.2 * (1 - deathProgress), 8, 8]} />
            <meshBasicMaterial
              color="#66ff66"
              transparent
              opacity={(1 - deathProgress) * 0.5}
            />
          </mesh>
        </group>
      )}

      {/* Injury indicators - visual wounds based on damage */}
      {!zombie.isDead && (
        <>
          {/* Blood wounds on body when injured */}
          {healthPercent < 0.75 && (
            <mesh position={[0.2, 0.3, 0.35]} rotation={[0.2, 0.5, 0]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshBasicMaterial
                color="#8b0000"
                transparent
                opacity={0.7}
              />
            </mesh>
          )}

          {/* More wounds when heavily damaged */}
          {healthPercent < 0.5 && (
            <>
              <mesh position={[-0.25, 0.5, 0.35]} rotation={[-0.3, -0.7, 0]}>
                <sphereGeometry args={[0.07, 8, 8]} />
                <meshBasicMaterial
                  color="#a00000"
                  transparent
                  opacity={0.8}
                />
              </mesh>
              <mesh position={[0.15, -0.1, 0.3]} rotation={[0.1, 0.2, 0]}>
                <sphereGeometry args={[0.06, 8, 8]} />
                <meshBasicMaterial
                  color="#8b0000"
                  transparent
                  opacity={0.7}
                />
              </mesh>
            </>
          )}

          {/* Critical damage - falling apart */}
          {healthPercent < 0.25 && (
            <mesh position={[-0.35, 0.2, 0.32]}>
              <sphereGeometry args={[0.09, 8, 8]} />
              <meshBasicMaterial
                color="#cc0000"
                transparent
                opacity={0.9}
              />
            </mesh>
          )}

          {/* Head damage indicator */}
          {healthPercent < 0.5 && (
            <mesh position={[0, 0.78, 0.25]}>
              <sphereGeometry args={[0.05, 6, 6]} />
              <meshBasicMaterial
                color="#8b0000"
                transparent
                opacity={0.5}
              />
            </mesh>
          )}
        </>
      )}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.49, 0]}>
        <circleGeometry args={[0.5, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.3 * opacity} />
      </mesh>
    </group>
  );
}
