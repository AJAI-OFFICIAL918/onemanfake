import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useGame, Drop as DropType } from "@/lib/stores/useGame";
import * as THREE from "three";

interface DropProps {
    drop: DropType;
}

export function Drop({ drop }: DropProps) {
    const groupRef = useRef<THREE.Group>(null);
    const { player, collectDrop } = useGame();
    const [collected, setCollected] = useState(false);

    useFrame((state, delta) => {
        if (!groupRef.current || collected) return;

        // Animation: Bob up and down and rotate
        const time = state.clock.getElapsedTime();
        groupRef.current.position.y = 0.5 + Math.sin(time * 2) * 0.2;
        groupRef.current.rotation.y += delta;

        // Check distance to player for collection
        const playerPos = new THREE.Vector3(...player.position);
        const dropPos = groupRef.current.position.clone();
        // Ignore Y axis for distance check
        dropPos.y = playerPos.y;

        const distance = playerPos.distanceTo(dropPos);

        if (distance < 1.5) {
            setCollected(true);
            collectDrop(drop.id);
            console.log(`[DROP] Collected ${drop.type} drop!`);
        }
    });

    if (collected) return null;

    const color = drop.type === 'health' ? "#ff0000" : "#00ff00"; // Red for health, Green for XP
    const emissive = drop.type === 'health' ? "#ff4444" : "#44ff44";

    return (
        <group ref={groupRef} position={drop.position}>
            {/* Glowing orb */}
            <mesh castShadow>
                <sphereGeometry args={[0.25, 16, 16]} />
                <meshStandardMaterial
                    color={color}
                    emissive={emissive}
                    emissiveIntensity={2}
                    transparent
                    opacity={0.8}
                />
            </mesh>

            {/* Inner core */}
            <mesh>
                <sphereGeometry args={[0.15, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
            </mesh>

            {/* Point light for glow effect */}
            <pointLight
                color={emissive}
                intensity={1}
                distance={3}
                decay={2}
            />

            {/* Floating particles ring */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.4, 0.45, 32]} />
                <meshBasicMaterial
                    color={emissive}
                    side={THREE.DoubleSide}
                    transparent
                    opacity={0.4}
                />
            </mesh>
        </group>
    );
}
