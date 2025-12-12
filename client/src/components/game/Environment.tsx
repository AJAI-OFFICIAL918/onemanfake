import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface TreeData {
  position: [number, number, number];
  scale: number;
  rotation: number;
  type: 'dead' | 'twisted';
}

interface RockData {
  position: [number, number, number];
  scale: [number, number, number];
  rotation: [number, number, number];
}

export function Environment() {
  // Pre-calculate tree positions
  const trees: TreeData[] = useMemo(() => {
    const result: TreeData[] = [];
    const count = 40;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 30 + (i % 5) * 15;
      const x = Math.cos(angle) * radius + (((i * 7) % 10) - 5);
      const z = Math.sin(angle) * radius + (((i * 11) % 10) - 5);

      result.push({
        position: [x, 0, z],
        scale: 0.8 + ((i * 3) % 5) * 0.1,
        rotation: ((i * 17) % 360) * (Math.PI / 180),
        type: i % 3 === 0 ? 'twisted' : 'dead',
      });
    }

    return result;
  }, []);

  // Pre-calculate rock positions
  const rocks: RockData[] = useMemo(() => {
    const result: RockData[] = [];
    const count = 30;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + 0.5;
      const radius = 20 + (i % 7) * 10;
      const x = Math.cos(angle) * radius + (((i * 13) % 8) - 4);
      const z = Math.sin(angle) * radius + (((i * 17) % 8) - 4);

      result.push({
        position: [x, 0.2, z],
        scale: [
          0.5 + ((i * 3) % 4) * 0.3,
          0.3 + ((i * 5) % 3) * 0.2,
          0.5 + ((i * 7) % 4) * 0.3,
        ],
        rotation: [
          ((i * 11) % 30) * 0.01,
          ((i * 13) % 360) * (Math.PI / 180),
          ((i * 17) % 20) * 0.01,
        ],
      });
    }

    return result;
  }, []);

  return (
    <group>
      {/* Sky dome - bright overcast */}
      <mesh>
        <sphereGeometry args={[200, 32, 32]} />
        <meshBasicMaterial
          color="#b8c4a8"
          side={THREE.BackSide}
        />
      </mesh>

      {/* Dead trees */}
      {trees.map((tree, i) => (
        <group
          key={`tree-${i}`}
          position={tree.position}
          scale={tree.scale}
          rotation={[0, tree.rotation, 0]}
        >
          {/* Trunk */}
          <mesh castShadow position={[0, 2, 0]}>
            <cylinderGeometry args={[0.2, 0.4, 4, 8]} />
            <meshStandardMaterial color="#3a2a1a" roughness={1} />
          </mesh>

          {/* Dead branches */}
          {tree.type === 'dead' ? (
            <>
              <mesh castShadow position={[0.5, 3.5, 0]} rotation={[0, 0, Math.PI / 4]}>
                <cylinderGeometry args={[0.05, 0.1, 1.5, 6]} />
                <meshStandardMaterial color="#2a1a0a" roughness={1} />
              </mesh>
              <mesh castShadow position={[-0.4, 3.2, 0.3]} rotation={[0.2, 0, -Math.PI / 5]}>
                <cylinderGeometry args={[0.05, 0.08, 1.2, 6]} />
                <meshStandardMaterial color="#2a1a0a" roughness={1} />
              </mesh>
              <mesh castShadow position={[0.2, 3.8, -0.4]} rotation={[-0.3, 0, Math.PI / 6]}>
                <cylinderGeometry args={[0.03, 0.06, 0.8, 6]} />
                <meshStandardMaterial color="#2a1a0a" roughness={1} />
              </mesh>
            </>
          ) : (
            <>
              {/* Twisted tree variant */}
              <mesh castShadow position={[0.3, 3.8, 0]} rotation={[0.2, 0.5, Math.PI / 3]}>
                <cylinderGeometry args={[0.08, 0.15, 2, 6]} />
                <meshStandardMaterial color="#1a1008" roughness={1} />
              </mesh>
              <mesh castShadow position={[-0.5, 3.5, 0.2]} rotation={[-0.3, -0.3, -Math.PI / 4]}>
                <cylinderGeometry args={[0.06, 0.12, 1.8, 6]} />
                <meshStandardMaterial color="#1a1008" roughness={1} />
              </mesh>
            </>
          )}
        </group>
      ))}

      {/* Rocks */}
      {rocks.map((rock, i) => (
        <mesh
          key={`rock-${i}`}
          position={rock.position}
          rotation={rock.rotation}
          scale={rock.scale}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#5a5a52"
            roughness={0.9}
            metalness={0.1}
          />
        </mesh>
      ))}

      {/* Scattered bones/skulls for atmosphere */}
      {Array.from({ length: 15 }).map((_, i) => {
        const angle = (i / 15) * Math.PI * 2;
        const radius = 15 + (i % 4) * 8;
        return (
          <group
            key={`bones-${i}`}
            position={[
              Math.cos(angle) * radius + ((i * 7) % 6) - 3,
              0.1,
              Math.sin(angle) * radius + ((i * 11) % 6) - 3,
            ]}
            rotation={[0, (i * 37) % 360 * (Math.PI / 180), 0]}
            scale={0.3}
          >
            {/* Skull */}
            <mesh castShadow>
              <sphereGeometry args={[0.3, 8, 8]} />
              <meshStandardMaterial color="#e8e0d0" roughness={0.9} />
            </mesh>
            {/* Eye sockets */}
            <mesh position={[0.1, 0.05, 0.2]}>
              <sphereGeometry args={[0.08, 6, 6]} />
              <meshBasicMaterial color="#1a1a1a" />
            </mesh>
            <mesh position={[-0.1, 0.05, 0.2]}>
              <sphereGeometry args={[0.08, 6, 6]} />
              <meshBasicMaterial color="#1a1a1a" />
            </mesh>
          </group>
        );
      })}

      {/* Ground fog effect */}
      {Array.from({ length: 100 }).map((_, i) => (
        <mesh
          key={`fog-${i}`}
          position={[
            ((i * 7) % 100) - 50,
            0.5 + ((i * 3) % 20) * 0.1,
            ((i * 11) % 100) - 50,
          ]}
        >
          <planeGeometry args={[3 + (i % 3), 0.5 + (i % 2) * 0.3]} />
          <meshBasicMaterial
            color="#c4b896"
            transparent
            opacity={0.1}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Distant mountains silhouette */}
      <mesh position={[0, 0, -100]} receiveShadow>
        <planeGeometry args={[400, 60]} />
        <meshStandardMaterial
          color="#6a7a5a"
          roughness={1}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Ruined structure in distance */}
      <group position={[60, 0, -50]} rotation={[0, -0.3, 0]}>
        <mesh castShadow>
          <boxGeometry args={[8, 15, 8]} />
          <meshStandardMaterial color="#4a4a42" roughness={1} />
        </mesh>
        <mesh position={[0, 9, 0]} castShadow>
          <boxGeometry args={[6, 3, 6]} />
          <meshStandardMaterial color="#3a3a32" roughness={1} />
        </mesh>
        <mesh position={[2, 12, 1]} rotation={[0.2, 0.3, 0.1]} castShadow>
          <boxGeometry args={[3, 2, 3]} />
          <meshStandardMaterial color="#4a4a42" roughness={1} />
        </mesh>
      </group>

      {/* Another ruined tower */}
      <group position={[-70, 0, -40]} rotation={[0, 0.5, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[4, 5, 20, 8]} />
          <meshStandardMaterial color="#5a5a52" roughness={1} />
        </mesh>
      </group>
    </group>
  );
}
