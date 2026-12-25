import * as THREE from 'three';
import { SITE_CONFIG } from '@/domain/config/site.config';
import type { ServiceModuleId } from '@/domain/types/company.types';
import type {
  ContactChannelMode,
  ContactRegionId,
  EmblemLayerId,
  SceneChapterId,
} from '@/domain/types/scene.types';
import {
  buildGoldenBeeEmblem,
  type GoldenBeeEmblemController,
} from './builders/GoldenBeeEmblemBuilder';
import { createHoneycombField } from './builders/HoneycombFieldBuilder';
import { createServiceCluster, SERVICES_ZONE_Y } from './builders/ServiceClusterBuilder';
import {
  CONTACT_ZONE_Y,
  createGearTrain,
  createLocationBeacon,
  PROCESS_ZONE_Y,
} from './builders/GearTrainBuilder';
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
  activeProcessStep: 0 | 1 | 2;
  activeContactChannel: ContactChannelMode;
  activeContactRegion: ContactRegionId;
  prefersReducedMotion: boolean;
}

export interface ThreeStageEngineOptions {
  readonly canvas: HTMLCanvasElement;
  readonly initialState: EngineExternalState;
  readonly getScrollVelocity: () => number;
  readonly decayScrollVelocity: (factor: number) => void;
  readonly getStageTimeline: () => number;
  readonly getAboutExplodeFactor: () => number;
  readonly getAboutProgress: () => number;
  readonly getServiceProgress: () => number;
  readonly getProcessProgress: () => number;
  readonly callbacks: InteractionCallbacks;
  readonly onContextLost: () => void;
  readonly onReady: () => void;
}

const MAX_DPR = 2;
const MOBILE_BREAKPOINT_PX = 960;
const MOBILE_CHROME_RESIZE_GUARD_PX = 160;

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

  private lastViewportWidth: number;
  private lastViewportHeight: number;

  private readonly canvas: HTMLCanvasElement;
  private readonly getScrollVelocity: () => number;
  private readonly decayScrollVelocity: (factor: number) => void;
  private readonly getStageTimeline: () => number;
  private readonly getAboutExplodeFactor: () => number;
  private readonly getAboutProgress: () => number;
  private readonly getServiceProgress: () => number;
  private readonly getProcessProgress: () => number;
  private readonly onContextLostCallback: () => void;

  constructor(options: ThreeStageEngineOptions) {
    this.canvas = options.canvas;
    this.state = { ...options.initialState };
    this.getScrollVelocity = options.getScrollVelocity;
    this.decayScrollVelocity = options.decayScrollVelocity;
    this.getStageTimeline = options.getStageTimeline;
    this.getAboutExplodeFactor = options.getAboutExplodeFactor;
    this.getAboutProgress = options.getAboutProgress;
    this.getServiceProgress = options.getServiceProgress;
    this.getProcessProgress = options.getProcessProgress;
    this.onContextLostCallback = options.onContextLost;

    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    const initialIsMobile = width < MOBILE_BREAKPOINT_PX;
    this.lastViewportWidth = width;
    this.lastViewportHeight = height;

    this.renderer = new THREE.WebGLRenderer({
      canvas: options.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.applyPixelRatio();
    this.renderer.setSize(width, height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#070e1a');
    this.scene.fog = new THREE.FogExp2('#070e1a', 0.042);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 90);
    this.camera.position.set(
      initialIsMobile ? 0 : -1.3,
      initialIsMobile ? -1.15 : 0.12,
      initialIsMobile ? 9.6 : 7.6
    );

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
    this.syncResponsivePlacement();

    this.cameraChoreographer = createCameraChoreographer(this.camera, initialIsMobile);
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
      onBeaconClick: () => {
        this.triggerBeaconPing();
        options.callbacks.onBeaconClick();
      },
    });
    this.interaction.setInteractiveTargets(
      null,
      this.serviceCluster.hitboxes,
      this.locationBeacon.hitboxMesh
    );

    window.addEventListener('resize', this.handleResize, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.canvas.addEventListener('webglcontextlost', this.handleWebGLContextLost);

    void this.loadEmblemAsync(options.onReady);
    this.startLoop();
  }

  private applyPixelRatio(): void {
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
  }

  private async loadEmblemAsync(onReady: () => void): Promise<void> {
    try {
      const builtEmblem = await buildGoldenBeeEmblem(SITE_CONFIG.logoSvgPath, this.materials);
      if (this.isDisposed) {
        builtEmblem.dispose();
        return;
      }
      this.emblem = builtEmblem;
      this.scene.add(this.emblem.rootGroup);
      this.interaction.setInteractiveTargets(
        this.emblem.hitboxMesh,
        this.serviceCluster.hitboxes,
        this.locationBeacon.hitboxMesh
      );
      this.syncResponsivePlacement();
      onReady();
    } catch {
      onReady();
    }
  }

  /**
   * Keeps all 4 3D model assemblies dead-center on X = 0 and cleanly fitted to the
   * viewport aspect ratio on Mobile (< 960px), while preserving Desktop right-side staging.
   */
  private syncResponsivePlacement(): void {
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    const isMobile = width < MOBILE_BREAKPOINT_PX;
    const aspect = width / height;

    if (this.emblem) {
      if (isMobile) {
        const emblemScale = Math.min(0.68, Math.max(0.5, aspect * 1.18));
        this.emblem.rootGroup.position.set(0, 0, 0);
        this.emblem.rootGroup.scale.setScalar(emblemScale);
      } else {
        this.emblem.rootGroup.position.set(1.35, 0.05, 0);
        this.emblem.rootGroup.scale.setScalar(1.0);
      }
    }

    if (isMobile) {
      const serviceScale = Math.min(0.88, Math.max(0.66, aspect * 1.5));
      this.serviceCluster.group.position.set(0, SERVICES_ZONE_Y, 0);
      this.serviceCluster.group.scale.setScalar(serviceScale);

      const gearScale = Math.min(0.84, Math.max(0.42, aspect * 0.94));
      this.gearTrain.group.position.set(0, PROCESS_ZONE_Y, -0.6);
      this.gearTrain.group.rotation.y = 0;
      this.gearTrain.group.scale.setScalar(gearScale);

      const beaconScale = Math.min(0.95, Math.max(0.72, aspect * 1.6));
      this.locationBeacon.group.position.set(0, CONTACT_ZONE_Y - 0.9, -1.2);
      this.locationBeacon.group.scale.setScalar(beaconScale);
    } else {
      this.serviceCluster.group.position.set(0, SERVICES_ZONE_Y, 0);
      this.serviceCluster.group.scale.setScalar(1.0);

      this.gearTrain.group.position.set(0, PROCESS_ZONE_Y + 0.15, -0.6);
      this.gearTrain.group.rotation.y = -0.08;
      this.gearTrain.group.scale.setScalar(1.0);

      this.locationBeacon.group.position.set(1.8, CONTACT_ZONE_Y - 0.9, -1.2);
      this.locationBeacon.group.scale.setScalar(1.0);
    }

    this.serviceCluster.group.updateMatrixWorld(true);
  }

  public syncState(nextState: EngineExternalState): void {
    this.state = { ...nextState };
  }

  public triggerGoldenPulse(): void {
    this.pulseBoost = 1.0;
    this.honeycombField.triggerPulse();
  }

  public triggerGearTorqueBoost(): void {
    this.gearTrain.triggerTorqueBoost();
  }

  public triggerBeaconPing(): void {
    this.locationBeacon.triggerRadarPing();
  }

  private readonly handleResize = (): void => {
    if (this.isDisposed) {
      return;
    }
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);

    // Prevent mobile Safari/Chrome URL-bar hide/show from causing resize jitter mid-scroll.
    if (
      width < MOBILE_BREAKPOINT_PX &&
      width === this.lastViewportWidth &&
      Math.abs(height - this.lastViewportHeight) < MOBILE_CHROME_RESIZE_GUARD_PX
    ) {
      return;
    }

    this.lastViewportWidth = width;
    this.lastViewportHeight = height;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.applyPixelRatio();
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

      const rawFrameMs = now - this.lastTimestamp;
      this.lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0.001, rawFrameMs / 1000));
      this.elapsedSeconds += dt;
      this.pulseBoost = Math.max(0, this.pulseBoost - dt * 0.72);

      this.interaction.update(dt, this.state.activeChapter);

      const isMobile = window.innerWidth < MOBILE_BREAKPOINT_PX;
      const scrollVelocity = this.getScrollVelocity();
      this.decayScrollVelocity(Math.exp(-7.2 * dt));

      const stageTimeline = this.getStageTimeline();
      const aboutProgress = this.getAboutProgress();
      const serviceProgress = this.getServiceProgress();
      const processProgress = this.getProcessProgress();

      this.cameraChoreographer.update(
        dt,
        stageTimeline,
        aboutProgress,
        serviceProgress,
        processProgress,
        isMobile,
        this.interaction.pointerNdc.x,
        this.interaction.pointerNdc.y,
        this.state.prefersReducedMotion
      );

      const camY = this.camera.position.y;
      this.lightingRig.updatePointerLight(
        this.interaction.pointerNdc.x,
        this.interaction.pointerNdc.y,
        camY,
        dt
      );

      // Camera-band zone visibility culling: only update and render zones near the viewport.
      const showEmblemZone = camY > -9.5;
      const showServicesZone = camY < -3 && camY > -19;
      const showProcessZone = camY < -14 && camY > -30;
      const showContactZone = camY < -23;

      if (this.emblem) {
        this.emblem.rootGroup.visible = showEmblemZone;
        if (showEmblemZone) {
          this.emblem.update(
            this.elapsedSeconds,
            dt,
            this.getAboutExplodeFactor(),
            aboutProgress,
            scrollVelocity,
            this.state.highlightedEmblemLayer,
            this.state.prefersReducedMotion,
            this.pulseBoost,
            this.interaction.dragYaw,
            this.interaction.dragPitch,
            this.interaction.pointerNdc.x,
            this.interaction.pointerNdc.y
          );
        }
      }

      this.honeycombField.group.visible = showEmblemZone;
      if (showEmblemZone) {
        this.honeycombField.update(
          this.elapsedSeconds,
          dt,
          this.interaction.pointerNdc.x * 7.5,
          this.interaction.pointerNdc.y * 4.5,
          scrollVelocity,
          this.state.prefersReducedMotion
        );
      }

      this.serviceCluster.group.visible = showServicesZone;
      if (showServicesZone) {
        this.serviceCluster.update(
          this.elapsedSeconds,
          dt,
          serviceProgress,
          this.state.hoveredModuleId,
          this.state.prefersReducedMotion
        );
      }

      this.gearTrain.group.visible = showProcessZone;
      if (showProcessZone) {
        this.gearTrain.update(
          this.elapsedSeconds,
          dt,
          processProgress,
          scrollVelocity,
          this.state.prefersReducedMotion
        );
      }

      this.locationBeacon.group.visible = showContactZone;
      if (showContactZone) {
        this.locationBeacon.update(
          this.elapsedSeconds,
          dt,
          this.state.activeContactChannel,
          this.state.activeContactRegion,
          this.interaction.pointerNdc.x,
          this.interaction.pointerNdc.y,
          this.interaction.beaconDragYaw,
          this.interaction.beaconDragPitch,
          this.state.prefersReducedMotion
        );
      }

      this.postProcessing.render();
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
