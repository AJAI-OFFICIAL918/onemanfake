import { useRef, useEffect, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { useGame } from "@/lib/stores/useGame";
import { useAudio } from "@/lib/stores/useAudio";

enum Controls {
  forward = "forward",
  backward = "backward",
  left = "left",
  right = "right",
  lightAttack = "lightAttack",
  heavyAttack = "heavyAttack",
  block = "block",
  dodge = "dodge",
}

const MOVE_SPEED = 8;
const ROTATION_SPEED = 10;
const ATTACK_COOLDOWN = 0.5;
const HEAVY_ATTACK_COOLDOWN = 0.8;
const DODGE_COOLDOWN = 1;
const DODGE_DURATION = 0.3;
const STAMINA_REGEN_RATE = 15;
const LIGHT_ATTACK_STAMINA = 15;
const HEAVY_ATTACK_STAMINA = 30;
const DODGE_STAMINA = 25;

export function Player() {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const weaponRef = useRef<THREE.Group>(null);

  const [, getKeys] = useKeyboardControls<Controls>();
  const {
    phase,
    player,
    updatePlayerPosition,
    playerAttack,
    endPlayerAttack,
    playerBlock,
    playerDodge,
    endPlayerDodge,
    useStamina,
    regenStamina,
    zombies,
    damageZombie,
    incrementKillCount,
    addScore,
  } = useGame();
  const { playHit } = useAudio();

  const attackCooldownRef = useRef(0);
  const dodgeCooldownRef = useRef(0);
  const dodgeDurationRef = useRef(0);
  const [attackProgress, setAttackProgress] = useState(0);
  const [currentRotation, setCurrentRotation] = useState(0);
  const hasHitThisAttackRef = useRef<Set<string>>(new Set());
  const [hitEffects, setHitEffects] = useState<Array<{ id: string, time: number, position: [number, number, number] }>>([]);

  const direction = useRef(new THREE.Vector3());

  const sparkPositions = useMemo(() => {
    return Array.from({ length: 8 }).map((_, i) => ({
      x: Math.cos(i * Math.PI / 4) * 0.5,
      z: Math.sin(i * Math.PI / 4) * 0.3,
    }));
  }, []);

  useEffect(() => {
    console.log("[PLAYER] Player component mounted");
  }, []);

  // Clean up old hit effects
  useEffect(() => {
    const timer = setInterval(() => {
      setHitEffects(prev => prev.filter(effect => Date.now() - effect.time < 300));
    }, 50);
    return () => clearInterval(timer);
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (phase !== "playing") return;

    const keys = getKeys();

    // Safety check: ensure keys object exists
    if (!keys) return;

    if (!player.isAttacking && !player.isDodging && !player.isBlocking) {
      regenStamina(STAMINA_REGEN_RATE * delta);
    }

    playerBlock(keys.block);

    if (attackCooldownRef.current > 0) {
      attackCooldownRef.current = Math.max(0, attackCooldownRef.current - delta);
    }
    if (dodgeCooldownRef.current > 0) {
      dodgeCooldownRef.current = Math.max(0, dodgeCooldownRef.current - delta);
    }

    if (player.isDodging) {
      dodgeDurationRef.current -= delta;
      if (dodgeDurationRef.current <= 0) {
        endPlayerDodge();
      }
    }

    if (player.isAttacking) {
      const attackDuration = player.attackType === 'heavy' ? HEAVY_ATTACK_COOLDOWN : ATTACK_COOLDOWN;
      setAttackProgress((prev) => {
        const newProgress = prev + delta / attackDuration;
        if (newProgress >= 1) {
          endPlayerAttack();
          hasHitThisAttackRef.current = new Set();
          return 0;
        }
        return newProgress;
      });

      if (attackProgress >= 0.3 && attackProgress <= 0.6) {
        const playerPos = groupRef.current.position;
        const attackRange = player.attackType === 'heavy' ? 3.5 : 2.5;
        const damage = player.attackType === 'heavy' ? 70 : 40;

        zombies.forEach((zombie) => {
          if (zombie.isDead) return;
          if (hasHitThisAttackRef.current.has(zombie.id)) return;

          const zombiePos = new THREE.Vector3(...zombie.position);
          const distance = playerPos.distanceTo(zombiePos);

          const toZombie = new THREE.Vector3().subVectors(zombiePos, playerPos).normalize();
          const playerForward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), currentRotation);
          const dot = toZombie.dot(playerForward);

          if (distance < attackRange && dot > 0.2) {
            console.log(`[PLAYER] Hit zombie ${zombie.id}! Distance: ${distance.toFixed(2)}, Damage: ${damage}`);
            damageZombie(zombie.id, damage);
            playHit();
            hasHitThisAttackRef.current.add(zombie.id);

            // Add sword hit effect at zombie location
            setHitEffects(prev => [...prev, {
              id: `hit-${zombie.id}-${Date.now()}`,
              time: Date.now(),
              position: zombie.position as [number, number, number]
            }]);

            if (zombie.health - damage <= 0) {
              incrementKillCount();
              addScore(100);
            }
          }
        });
      }
    }

    if (keys.dodge && dodgeCooldownRef.current <= 0 && !player.isDodging && player.stamina >= DODGE_STAMINA) {
      if (useStamina(DODGE_STAMINA)) {
        console.log("[PLAYER] Dodge triggered");
        playerDodge();
        dodgeCooldownRef.current = DODGE_COOLDOWN;
        dodgeDurationRef.current = DODGE_DURATION;
      }
    }

    if (keys.lightAttack && attackCooldownRef.current <= 0 && !player.isAttacking && player.stamina >= LIGHT_ATTACK_STAMINA) {
      if (useStamina(LIGHT_ATTACK_STAMINA)) {
        console.log("[PLAYER] Light attack triggered");
        playerAttack('light');
        attackCooldownRef.current = ATTACK_COOLDOWN;
        setAttackProgress(0);
        hasHitThisAttackRef.current = new Set();
      }
    }

    if (keys.heavyAttack && attackCooldownRef.current <= 0 && !player.isAttacking && player.stamina >= HEAVY_ATTACK_STAMINA) {
      if (useStamina(HEAVY_ATTACK_STAMINA)) {
        console.log("[PLAYER] Heavy attack triggered");
        playerAttack('heavy');
        attackCooldownRef.current = HEAVY_ATTACK_COOLDOWN;
        setAttackProgress(0);
        hasHitThisAttackRef.current = new Set();
      }
    }

    // Movement
    direction.current.set(0, 0, 0);

    if (keys.forward) direction.current.z -= 1;
    if (keys.backward) direction.current.z += 1;
    if (keys.left) direction.current.x -= 1;
    if (keys.right) direction.current.x += 1;

    // Normalize and apply speed
    if (direction.current.length() > 0) {
      direction.current.normalize();

      // Calculate target rotation based on movement direction
      const targetRotation = Math.atan2(direction.current.x, direction.current.z);

      // Smooth rotation
      let rotationDiff = targetRotation - currentRotation;
      while (rotationDiff > Math.PI) rotationDiff -= Math.PI * 2;
      while (rotationDiff < -Math.PI) rotationDiff += Math.PI * 2;
      setCurrentRotation((prev) => prev + rotationDiff * ROTATION_SPEED * delta);

      // Apply movement with dodge speed boost
      const speedMultiplier = player.isDodging ? 2.5 : 1;
      const moveSpeed = MOVE_SPEED * speedMultiplier * delta;

      groupRef.current.position.x += direction.current.x * moveSpeed;
      groupRef.current.position.z += direction.current.z * moveSpeed;
    }

    // Apply rotation to the group
    groupRef.current.rotation.y = currentRotation;

    // Update position in game state
    updatePlayerPosition([
      groupRef.current.position.x,
      groupRef.current.position.y,
      groupRef.current.position.z,
    ]);

    // Animate weapon during attack with realistic impact
    if (weaponRef.current && player.isAttacking) {
      const isHeavy = player.attackType === 'heavy';

      // Weapon swing arc - more aggressive
      const swingAngle = Math.sin(attackProgress * Math.PI) * (isHeavy ? 3.2 : 2.2);
      weaponRef.current.rotation.x = -swingAngle;
      weaponRef.current.rotation.z = Math.sin(attackProgress * Math.PI * 2) * 0.7;

      // Weapon extends forward during swing (more impact)
      weaponRef.current.position.z = Math.sin(attackProgress * Math.PI) * (isHeavy ? 0.8 : 0.4);

      // Body weight shift - full body engagement
      const bodyLean = Math.sin(attackProgress * Math.PI) * (isHeavy ? 0.6 : 0.35);
      const bodyTilt = Math.sin(attackProgress * Math.PI * 2) * (isHeavy ? 0.3 : 0.15);

      if (meshRef.current) {
        meshRef.current.rotation.z = bodyLean;
        meshRef.current.rotation.x = bodyTilt;
      }

      // Full body thrust with realistic momentum
      const thrustHeight = Math.sin(attackProgress * Math.PI) * (isHeavy ? 0.5 : 0.25);
      const thrustForward = Math.sin(attackProgress * Math.PI) * (isHeavy ? 0.6 : 0.3);

      groupRef.current.position.y = 0.5 + thrustHeight;
      groupRef.current.position.z -= thrustForward * 0.1;
    } else {
      // Reset rotations and position when not attacking
      if (meshRef.current) {
        meshRef.current.rotation.z = 0;
        meshRef.current.rotation.x = 0;
      }
      if (weaponRef.current) {
        weaponRef.current.position.z = 0;
      }
    }

    // Bobbing animation when moving - stealth walk
    if (direction.current.length() > 0 && !player.isAttacking) {
      const bobAmount = Math.sin(state.clock.elapsedTime * 8) * 0.05;
      groupRef.current.position.y = 0.5 + bobAmount;
      // Subtle body sway during movement
      if (meshRef.current) {
        meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 4) * 0.05;
      }
    } else if (!player.isAttacking) {
      groupRef.current.position.y = 0.5;
      // Idle stance - ready posture with slight sway
      if (meshRef.current) {
        meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.5) * 0.03;
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.5, 0]}>
      {/* Main body - assassin armor */}
      <mesh ref={meshRef} castShadow>
        <capsuleGeometry args={[0.35, 0.95, 8, 16]} />
        <meshStandardMaterial
          color="#1a1a1a"
          roughness={0.5}
          metalness={0.6}
        />
      </mesh>

      {/* Chest plate - metallic armor */}
      <mesh position={[0, 0.2, 0.1]} castShadow>
        <boxGeometry args={[0.5, 0.6, 0.2]} />
        <meshStandardMaterial
          color="#2a2a2a"
          roughness={0.3}
          metalness={0.9}
        />
      </mesh>

      {/* Left shoulder armor */}
      <mesh position={[-0.35, 0.5, 0]} castShadow>
        <sphereGeometry args={[0.15, 12, 12]} />
        <meshStandardMaterial
          color="#1a1a1a"
          roughness={0.4}
          metalness={0.8}
        />
      </mesh>

      {/* Right shoulder armor */}
      <mesh position={[0.35, 0.5, 0]} castShadow>
        <sphereGeometry args={[0.15, 12, 12]} />
        <meshStandardMaterial
          color="#1a1a1a"
          roughness={0.4}
          metalness={0.8}
        />
      </mesh>

      {/* Head - assassin hood/mask */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial
          color="#0d0d0d"
          roughness={0.6}
          metalness={0.2}
        />
      </mesh>

      {/* Eye holes - glowing */}
      <mesh position={[0.06, 1.0, 0.2]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshBasicMaterial color="#ff6600" />
      </mesh>
      <mesh position={[-0.06, 1.0, 0.2]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshBasicMaterial color="#ff6600" />
      </mesh>

      {/* Mask/nose piece */}
      <mesh position={[0, 0.88, 0.22]} castShadow>
        <boxGeometry args={[0.08, 0.12, 0.08]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.4}
        />
      </mesh>

      {/* Dark flowing cloak/robe */}
      <mesh position={[0, 0.1, 0.35]} castShadow>
        <boxGeometry args={[1.0, 1.3, 0.15]} />
        <meshStandardMaterial
          color="#0a0a0a"
          roughness={0.95}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Left cloak side */}
      <mesh position={[-0.5, 0.2, 0.3]} rotation={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.3, 1.0, 0.1]} />
        <meshStandardMaterial
          color="#0d0d0d"
          roughness={0.95}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Right cloak side */}
      <mesh position={[0.5, 0.2, 0.3]} rotation={[0, -0.3, 0]} castShadow>
        <boxGeometry args={[0.3, 1.0, 0.1]} />
        <meshStandardMaterial
          color="#0d0d0d"
          roughness={0.95}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Weapon group - dual daggers/short swords style */}
      <group ref={weaponRef} position={[0.5, 0.3, 0]}>
        {/* Main weapon handle - dark assassin dagger */}
        <mesh position={[0, -0.35, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.45, 6]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.9} metalness={0.3} />
        </mesh>

        {/* Weapon crossguard - sleek */}
        <mesh position={[0, -0.08, 0]} castShadow>
          <boxGeometry args={[0.25, 0.04, 0.08]} />
          <meshStandardMaterial
            color="#8b7355"
            roughness={0.5}
            metalness={0.7}
          />
        </mesh>

        {/* Blade - dark steel */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[0.06, 1.3, 0.015]} />
          <meshStandardMaterial
            color="#a9a9a9"
            roughness={0.15}
            metalness={0.95}
            emissive="#1a1a1a"
            emissiveIntensity={0}
          />
        </mesh>

        {/* Blade tip - sharp point */}
        <mesh position={[0, 1.35, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
          <coneGeometry args={[0.05, 0.2, 4]} />
          <meshStandardMaterial
            color="#c0c0c0"
            roughness={0.1}
            metalness={1}
          />
        </mesh>

        {/* Blood groove on blade */}
        <mesh position={[0.03, 0.65, 0]}>
          <boxGeometry args={[0.01, 1.3, 0.01]} />
          <meshBasicMaterial color="#330000" />
        </mesh>
      </group>

      {/* Second weapon (off-hand dagger) */}
      <group position={[-0.5, 0.3, 0]}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.35, 6]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.9} metalness={0.3} />
        </mesh>
        <mesh position={[0, -0.05, 0]} castShadow>
          <boxGeometry args={[0.2, 0.03, 0.06]} />
          <meshStandardMaterial
            color="#8b7355"
            roughness={0.5}
            metalness={0.7}
          />
        </mesh>
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[0.05, 1.0, 0.012]} />
          <meshStandardMaterial
            color="#a9a9a9"
            roughness={0.15}
            metalness={0.95}
          />
        </mesh>
      </group>

      {/* Dodge effect */}
      {player.isDodging && (
        <mesh>
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.2}
          />
        </mesh>
      )}

      {/* Block shield effect */}
      {player.isBlocking && (
        <mesh position={[0, 0.5, -0.6]}>
          <circleGeometry args={[0.8, 16]} />
          <meshBasicMaterial
            color="#4488ff"
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Attack effect */}
      {player.isAttacking && (
        <group>
          {/* Weapon trail effect */}
          <mesh position={[0.5, 0.8, -0.5]}>
            <planeGeometry args={[0.5, 1.5]} />
            <meshBasicMaterial
              color={player.attackType === 'heavy' ? "#ff4400" : "#ffaa00"}
              transparent
              opacity={0.4 * (1 - attackProgress)}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Impact sparks */}
          {attackProgress > 0.4 && attackProgress < 0.6 && (
            <>
              {sparkPositions.map((spark, i) => (
                <mesh
                  key={i}
                  position={[
                    spark.x,
                    0.8 + Math.sin(attackProgress * Math.PI * 4) * 0.3,
                    -0.8 + spark.z,
                  ]}
                >
                  <sphereGeometry args={[0.03, 8, 8]} />
                  <meshBasicMaterial
                    color="#ffff00"
                    transparent
                    opacity={0.8}
                  />
                </mesh>
              ))}
            </>
          )}
        </group>
      )}

      {/* Sword hit effects - particles and light bursts from sword blade when hitting zombies */}
      {hitEffects.map((effect) => {
        const elapsed = Date.now() - effect.time;
        const progress = elapsed / 300;
        const scale = 1 - progress;

        return (
          <group key={effect.id} position={effect.position}>
            {/* Impact light burst */}
            <mesh position={[0, 0.2, 0]}>
              <sphereGeometry args={[0.3 * scale, 8, 8]} />
              <meshBasicMaterial
                color="#ff6600"
                transparent
                opacity={0.5 * scale}
              />
            </mesh>

            {/* Sword slash particles - radiate outward */}
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const angle = (i / 6) * Math.PI * 2;
              const distance = progress * 1.5;
              return (
                <mesh
                  key={`spark-${i}`}
                  position={[
                    Math.cos(angle) * distance,
                    0.2 + Math.sin(progress * Math.PI) * 0.3,
                    Math.sin(angle) * distance,
                  ]}
                >
                  <sphereGeometry args={[0.05, 4, 4]} />
                  <meshBasicMaterial
                    color={i % 2 === 0 ? "#ffaa00" : "#ff6600"}
                    transparent
                    opacity={0.6 * scale}
                  />
                </mesh>
              );
            })}

            {/* Sword impact flash */}
            {progress < 0.2 && (
              <mesh position={[0, 0.2, 0]}>
                <planeGeometry args={[1.2, 1.2]} />
                <meshBasicMaterial
                  color="#ffffff"
                  transparent
                  opacity={(0.2 - progress) * 5 * 0.3}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Shadow under player */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.49, 0]}>
        <circleGeometry args={[0.6, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.3} />
      </mesh>
    </group>
  );
}
