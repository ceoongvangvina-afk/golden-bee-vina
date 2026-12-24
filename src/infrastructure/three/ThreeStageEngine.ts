import * as THREE from 'three';
import { SITE_CONFIG } from '@/domain/config/site.config';
import type { ServiceModuleId } from '@/domain/types/company.types';
import type {
  EmblemLayerId,
  SceneChapterId,
  SceneQualityTier,
} from '@/domain/types/scene.types';
import {
  buildGoldenBeeEmblem,
  type GoldenBeeEmblemController,
} from './builders/GoldenBeeEmblemBuilder';
import { createHoneycombField } from './builders/HoneycombFieldBuilder';
import { createServiceCluster } from './builders/ServiceClusterBuilder';
import { createGearTrain, createLocationBeacon } from './builders/GearTrainBuilder';
import { createGoldenBeeMaterials } from './materials/goldenBeeMaterials';
import { createCameraChoreographer } from './systems/CameraChoreographer';
import {
  createInteractionController,
  type InteractionCallbacks,
} from './systems/InteractionController';
import { createLightingRig } from './systems/LightingRig';
import { createPostProcessingPipeline } from './systems/PostProcessingPipeline';

export interface EngineExternalState {
  activeChapter: SceneChapterId;
  selectedModuleId: ServiceModuleId | null;
  hoveredModuleId: ServiceModuleId | null;
  highlightedEmblemLayer: EmblemLayerId;
  isExplodedView: boolean;
  activeProcessStep: 0 | 1 | 2;
  qualityTier: SceneQualityTier;
  prefersReducedMotion: boolean;
}

export interface ThreeStageEngineOptions {
  readonly canvas: HTMLCanvasElement;
  readonly initialState: EngineExternalState;
  readonly callbacks: InteractionCallbacks;
  readonly onContextLost: () => void;
  readonly onReady: () => void;
}

export class ThreeStageEngine {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly materials: ReturnType<typeof createGoldenBeeMaterials>;
  private readonly lightingRig: ReturnType<typeof createLightingRig>;
  private readonly honeycombField: ReturnType<typeof createHoneycombField>;
  private readonly serviceCluster: ReturnType<typeof createServiceCluster>;
  private readonly gearTrain: ReturnType<typeof createGearTrain>;
  private readonly locationBeacon: ReturnType<typeof createLocationBeacon>;
  private readonly cameraChoreographer: ReturnType<typeof createCameraChoreographer>;
  private readonly postProcessing: ReturnType<typeof createPostProcessingPipeline>;
  private readonly interaction: ReturnType<typeof createInteractionController>;

  private emblem: GoldenBeeEmblemController | null = null;
  private state: EngineExternalState;
  private rafId: number | null = null;
  private isDisposed = false;
  private isPaused = false;
  private lastTimestamp = 0;
  private elapsedSeconds = 0;
  private pulseBoost = 0;
  private readonly canvas: HTMLCanvasElement;
  private readonly onContextLostCallback: () => void;

  constructor(options: ThreeStageEngineOptions) {
    this.canvas = options.canvas;
    this.state = { ...options.initialState };
    this.onContextLostCallback = options.onContextLost;

    const width = window.innerWidth;
    const height = window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      canvas: options.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#070e1a');
    this.scene.fog = new THREE.FogExp2('#070e1a', 0.042);

    this.camera = new THREE.PerspectiveCamera(42, width / Math.max(1, height), 0.1, 90);
    this.camera.position.set(-1.35, 0.15, 7.6);

    this.materials = createGoldenBeeMaterials();
    this.lightingRig = createLightingRig(this.renderer, this.scene);

    this.honeycombField = createHoneycombField(this.materials);
    this.serviceCluster = createServiceCluster(this.materials);
    this.gearTrain = createGearTrain(this.materials);
    this.locationBeacon = createLocationBeacon(this.materials);

    this.scene.add(
      this.honeycombField.group,
      this.serviceCluster.group,
      this.gearTrain.group,
      this.locationBeacon.group
    );

    this.cameraChoreographer = createCameraChoreographer(this.camera);
    this.postProcessing = createPostProcessingPipeline(
      this.renderer,
      this.scene,
      this.camera,
      width,
      height
    );

    this.interaction = createInteractionController(this.camera, {
      onHoverModule: options.callbacks.onHoverModule,
      onSelectModule: options.callbacks.onSelectModule,
      onEmblemClick: () => {
        this.triggerGoldenPulse();
        options.callbacks.onEmblemClick();
      },
    });
    this.interaction.setInteractiveTargets(null, this.serviceCluster.hitboxes);

    window.addEventListener('resize', this.handleResize, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.canvas.addEventListener('webglcontextlost', this.handleWebGLContextLost);

    void this.loadEmblemAsync(options.onReady);
    this.startLoop();
  }

  private async loadEmblemAsync(onReady: () => void): Promise<void> {
    try {
      const builtEmblem = await buildGoldenBeeEmblem(SITE_CONFIG.logoSvgPath, this.materials);
      if (this.isDisposed) {
        builtEmblem.dispose();
        return;
      }
      this.emblem = builtEmblem;
      this.emblem.rootGroup.position.set(1.25, 0.05, 0);
      this.scene.add(this.emblem.rootGroup);
      this.interaction.setInteractiveTargets(
        this.emblem.hitboxMesh,
        this.serviceCluster.hitboxes
      );
      this.syncResponsivePlacement();
      onReady();
    } catch {
      // Even if SVG fails unexpectedly, keep the rest of the 3D stage running cleanly.
      onReady();
    }
  }

  private syncResponsivePlacement(): void {
    const isMobile = window.innerWidth < 900;
    if (this.emblem) {
      this.emblem.rootGroup.position.set(isMobile ? 0 : 1.35, isMobile ? 1.85 : 0.05, 0);
      this.emblem.rootGroup.scale.setScalar(isMobile ? 0.62 : 1.0);
    }
  }

  public syncState(nextState: EngineExternalState): void {
    this.state = { ...nextState };
    const maxDpr = nextState.qualityTier === 'high' ? 2 : 1.25;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  }

  public triggerGoldenPulse(): void {
    this.pulseBoost = 1.0;
    this.honeycombField.triggerPulse();
  }

  private readonly handleResize = (): void => {
    if (this.isDisposed) {
      return;
    }
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.postProcessing.resize(width, height);
    this.syncResponsivePlacement();
  };

  private readonly handleVisibilityChange = (): void => {
    this.isPaused = document.hidden;
    if (!this.isPaused) {
      this.lastTimestamp = performance.now();
    }
  };

  private readonly handleWebGLContextLost = (event: Event): void => {
    event.preventDefault();
    this.isPaused = true;
    this.onContextLostCallback();
  };

  private startLoop(): void {
    this.lastTimestamp = performance.now();
    const tick = (now: number): void => {
      if (this.isDisposed) {
        return;
      }
      this.rafId = window.requestAnimationFrame(tick);
      if (this.isPaused) {
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;
      this.elapsedSeconds += dt;
      this.pulseBoost = Math.max(0, this.pulseBoost - dt * 0.72);

      this.interaction.update(dt);

      const isMobile = window.innerWidth < 900;
      const focusedModulePos = this.state.selectedModuleId
        ? this.serviceCluster.getModuleWorldPosition(this.state.selectedModuleId)
        : null;

      this.cameraChoreographer.update(
        dt,
        this.state.activeChapter,
        isMobile,
        this.interaction.pointerNdc.x,
        this.interaction.pointerNdc.y,
        focusedModulePos,
        this.state.selectedModuleId,
        this.state.prefersReducedMotion
      );

      this.lightingRig.updatePointerLight(
        this.interaction.pointerNdc.x,
        this.interaction.pointerNdc.y,
        this.camera.position.y,
        dt
      );

      if (this.emblem) {
        this.emblem.update(
          this.elapsedSeconds,
          dt,
          this.state.isExplodedView,
          this.state.highlightedEmblemLayer,
          this.state.prefersReducedMotion,
          this.pulseBoost,
          this.interaction.dragYaw,
          this.interaction.dragPitch,
          this.interaction.pointerNdc.x,
          this.interaction.pointerNdc.y
        );
      }

      this.honeycombField.update(
        this.elapsedSeconds,
        dt,
        this.interaction.pointerNdc.x * 7.5,
        this.interaction.pointerNdc.y * 4.5,
        this.state.prefersReducedMotion
      );

      this.serviceCluster.update(
        this.elapsedSeconds,
        dt,
        this.state.selectedModuleId,
        this.state.hoveredModuleId,
        this.state.prefersReducedMotion
      );

      this.gearTrain.update(
        this.elapsedSeconds,
        dt,
        this.state.activeProcessStep,
        this.state.prefersReducedMotion
      );

      this.locationBeacon.update(this.elapsedSeconds, this.state.prefersReducedMotion);

      this.postProcessing.render(this.state.qualityTier);
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  public dispose(): void {
    this.isDisposed = true;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.canvas.removeEventListener('webglcontextlost', this.handleWebGLContextLost);

    this.interaction.dispose();
    this.emblem?.dispose();
    this.honeycombField.dispose();
    this.serviceCluster.dispose();
    this.gearTrain.dispose();
    this.locationBeacon.dispose();
    this.lightingRig.dispose();
    this.postProcessing.dispose();
    this.materials.dispose();
    this.renderer.dispose();
  }
}
