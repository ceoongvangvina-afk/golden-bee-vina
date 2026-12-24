import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { SceneQualityTier } from '@/domain/types/scene.types';

export interface PostProcessingController {
  render(qualityTier: SceneQualityTier): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

const BLOOM_RESOLUTION_SCALE = 0.5;

export function createPostProcessingPipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number
): PostProcessingController {
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);

  // Half-resolution bloom cuts fragment fill-rate by ~75% while producing a silkier gold glow.
  const bloomWidth = Math.max(1, Math.floor(width * BLOOM_RESOLUTION_SCALE));
  const bloomHeight = Math.max(1, Math.floor(height * BLOOM_RESOLUTION_SCALE));

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(bloomWidth, bloomHeight),
    0.34,
    0.58,
    0.78
  );
  const outputPass = new OutputPass();

  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  return {
    render(qualityTier: SceneQualityTier): void {
      if (qualityTier === 'high') {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    },
    resize(nextWidth: number, nextHeight: number): void {
      composer.setSize(nextWidth, nextHeight);
      bloomPass.resolution.set(
        Math.max(1, Math.floor(nextWidth * BLOOM_RESOLUTION_SCALE)),
        Math.max(1, Math.floor(nextHeight * BLOOM_RESOLUTION_SCALE))
      );
    },
    dispose(): void {
      bloomPass.dispose();
      composer.dispose();
    },
  };
}
