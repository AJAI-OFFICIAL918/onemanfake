import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function Lighting() {
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);

  useFrame(({ clock }) => {
    if (sunRef.current) {
      const time = clock.getElapsedTime() * 0.1;
      sunRef.current.position.x = Math.sin(time) * 50;
      sunRef.current.position.z = Math.cos(time) * 50;
    }
  });

  return (
    <>
      {/* Main sun light - bright golden daylight matching Elden Ring reference */}
      <directionalLight
        ref={sunRef}
        position={[30, 40, 20]}
        intensity={2.5}
        color="#ffd89b"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-camera-far={150}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-bias={-0.0001}
      />

      {/* Secondary fill light for softer shadows */}
      <directionalLight
        position={[-20, 30, -10]}
        intensity={0.8}
        color="#87ceeb"
      />

      {/* Ambient light for overall scene brightness */}
      <ambientLight ref={ambientRef} intensity={0.6} color="#c4b896" />

      {/* Hemisphere light for natural sky/ground color blending */}
      <hemisphereLight
        args={["#87ceeb", "#8b7355", 0.6]}
        position={[0, 50, 0]}
      />

      {/* Warm rim light from behind */}
      <directionalLight
        position={[-30, 20, -40]}
        intensity={0.5}
        color="#ff8c42"
      />

      {/* Point lights for atmospheric highlights */}
      <pointLight
        position={[0, 10, 0]}
        intensity={0.3}
        color="#ffecd2"
        distance={50}
      />
    </>
  );
}
