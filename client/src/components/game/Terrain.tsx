import { useRef, useMemo } from "react";
import { useTexture, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function Terrain() {
  const meshRef = useRef<THREE.Mesh>(null);
  const grassGroupRef = useRef<THREE.Group>(null);
  
  const grassTexture = useTexture("/textures/grass.png");
  
  useMemo(() => {
    grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
    grassTexture.repeat.set(40, 40);
  }, [grassTexture]);

  // Animated grass blade positions
  const grassBlades = useMemo(() => {
    const blades = [];
    const gridSize = 50;
    const spacing = 4;
    
    for (let x = -gridSize/2; x < gridSize/2; x += spacing) {
      for (let z = -gridSize/2; z < gridSize/2; z += spacing) {
        blades.push({
          x: x + (Math.random() - 0.5) * spacing * 0.6,
          z: z + (Math.random() - 0.5) * spacing * 0.6,
          height: 0.3 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
    return blades;
  }, []);

  useFrame(({ clock }) => {
    if (grassGroupRef.current) {
      grassGroupRef.current.children.forEach((blade, i) => {
        const grassBlade = grassBlades[i];
        if (!grassBlade) return;
        
        // Wind wave animation
        const windStrength = Math.sin(clock.elapsedTime * 1.2 + grassBlade.phase) * 0.15;
        blade.rotation.z = windStrength;
        blade.rotation.x = Math.sin(clock.elapsedTime * 0.8 + grassBlade.phase * 2) * 0.08;
      });
    }
  });

  return (
    <group>
      {/* Main terrain base */}
      <mesh
        ref={meshRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.5, 0]}
        receiveShadow
      >
        <planeGeometry args={[200, 200, 100, 100]} />
        <meshStandardMaterial
          map={grassTexture}
          color="#6d8a5f"
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>

      {/* Animated grass blades */}
      <group ref={grassGroupRef}>
        {grassBlades.map((blade, i) => (
          <mesh
            key={i}
            position={[blade.x, 0, blade.z]}
            rotation={[0, Math.random() * Math.PI * 2, 0]}
            castShadow
          >
            <boxGeometry args={[0.08, blade.height, 0.02]} />
            <meshStandardMaterial
              color={Math.random() > 0.5 ? "#7a9d5f" : "#6d8a5f"}
              roughness={0.9}
              metalness={0}
            />
          </mesh>
        ))}
      </group>

      {/* Marshy water areas - animated */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, -0.25, 15]} receiveShadow>
        <circleGeometry args={[15, 32]} />
        <meshStandardMaterial
          color="#2d4a3a"
          roughness={0.15}
          metalness={0.4}
          transparent
          opacity={0.8}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-25, -0.25, -20]} receiveShadow>
        <circleGeometry args={[10, 32]} />
        <meshStandardMaterial
          color="#2d4a3a"
          roughness={0.15}
          metalness={0.4}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Hill variations for depth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[40, 2, 30]} receiveShadow>
        <circleGeometry args={[25, 32]} />
        <meshStandardMaterial
          color="#6d8a5f"
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>

      {/* Ground fog meshes */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.5, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshBasicMaterial
          color="#c4b896"
          transparent
          opacity={0.03}
        />
      </mesh>
    </group>
  );
}
