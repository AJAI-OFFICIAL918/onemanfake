import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useGame } from "@/lib/stores/useGame";

const CAMERA_OFFSET = new THREE.Vector3(0, 12, 18);
const CAMERA_LOOK_OFFSET = new THREE.Vector3(0, 0, -5);
const CAMERA_SMOOTHNESS = 5;

export function Camera() {
  const { camera } = useThree();
  const { player, phase } = useGame();
  
  const targetPosition = useRef(new THREE.Vector3());
  const targetLookAt = useRef(new THREE.Vector3());
  const currentPosition = useRef(new THREE.Vector3(0, 12, 18));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    if (phase !== "playing" && phase !== "paused") return;

    const playerPos = new THREE.Vector3(...player.position);
    
    // Calculate target camera position (behind and above player)
    targetPosition.current.copy(playerPos).add(CAMERA_OFFSET);
    
    // Calculate target look-at position (slightly in front of player)
    targetLookAt.current.copy(playerPos).add(CAMERA_LOOK_OFFSET);

    // Smoothly interpolate camera position
    currentPosition.current.lerp(targetPosition.current, CAMERA_SMOOTHNESS * delta);
    currentLookAt.current.lerp(targetLookAt.current, CAMERA_SMOOTHNESS * delta);

    // Apply to camera
    camera.position.copy(currentPosition.current);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}
