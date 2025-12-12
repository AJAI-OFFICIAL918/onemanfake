import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGame } from "@/lib/stores/useGame";

export function DynamicLighting() {
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemisphereRef = useRef<THREE.HemisphereLight>(null);
  
  const { isDayTime } = useGame();

  useFrame(({ clock }) => {
    if (sunRef.current) {
      const time = clock.getElapsedTime() * 0.1;
      sunRef.current.position.x = Math.sin(time) * 50;
      sunRef.current.position.z = Math.cos(time) * 50;
    }
  });

  if (isDayTime) {
    return (
      <>
        {/* Daytime: Bright golden sun */}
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
        
        {/* Daytime fill light */}
        <directionalLight
          position={[-20, 30, -10]}
          intensity={0.8}
          color="#87ceeb"
        />
        
        {/* Daytime ambient */}
        <ambientLight ref={ambientRef} intensity={0.6} color="#c4b896" />
        
        {/* Daytime hemisphere */}
        <hemisphereLight
          ref={hemisphereRef}
          args={["#87ceeb", "#8b7355", 0.6]}
          position={[0, 50, 0]}
        />
        
        {/* Daytime rim light */}
        <directionalLight
          position={[-30, 20, -40]}
          intensity={0.5}
          color="#ff8c42"
        />
        
        {/* Daytime point light */}
        <pointLight
          position={[0, 10, 0]}
          intensity={0.3}
          color="#ffecd2"
          distance={50}
        />
      </>
    );
  } else {
    return (
      <>
        {/* Nighttime: Dim blue moon */}
        <directionalLight
          ref={sunRef}
          position={[30, 40, 20]}
          intensity={0.3}
          color="#8899ff"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-far={150}
          shadow-camera-left={-50}
          shadow-camera-right={50}
          shadow-camera-top={50}
          shadow-camera-bottom={-50}
          shadow-bias={-0.0001}
        />
        
        {/* Nighttime fill light (stars) */}
        <directionalLight
          position={[-20, 30, -10]}
          intensity={0.15}
          color="#4488ff"
        />
        
        {/* Nighttime ambient (very dark) */}
        <ambientLight ref={ambientRef} intensity={0.15} color="#1a2a5a" />
        
        {/* Nighttime hemisphere (dark sky to ground) */}
        <hemisphereLight
          ref={hemisphereRef}
          args={["#334466", "#1a1a1a", 0.3]}
          position={[0, 50, 0]}
        />
        
        {/* Nighttime rim light (faint) */}
        <directionalLight
          position={[-30, 20, -40]}
          intensity={0.1}
          color="#6655ff"
        />
        
        {/* Nighttime point light (very faint) */}
        <pointLight
          position={[0, 10, 0]}
          intensity={0.05}
          color="#5588ff"
          distance={30}
        />
      </>
    );
  }
}
