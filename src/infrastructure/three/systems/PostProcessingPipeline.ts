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

export function createPostProcessingPipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number
): PostProcessingController {
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);

  // Subtle luxury specular bloom tuned strictly for golden edges and emissive windows.
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(width, height),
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
      bloomPass.resolution.set(nextWidth, nextHeight);
    },
    dispose(): void {
      bloomPass.dispose();
      composer.dispose();
    },
  };
}
