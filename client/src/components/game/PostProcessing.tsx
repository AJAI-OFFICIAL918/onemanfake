import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";

export function PostProcessing() {
  return (
    <EffectComposer>
      {/* Subtle bloom for atmosphere - toned down for bright daylight */}
      <Bloom
        intensity={0.15}
        luminanceThreshold={0.8}
        luminanceSmoothing={0.9}
        blendFunction={BlendFunction.ADD}
      />
      
      {/* Light vignette for cinematic look - reduced for brightness */}
      <Vignette
        offset={0.4}
        darkness={0.3}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  );
}
