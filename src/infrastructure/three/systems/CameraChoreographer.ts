import * as THREE from 'three';
import type { ServiceModuleId } from '@/domain/types/company.types';
import { SERVICES_ZONE_Y } from '../builders/ServiceClusterBuilder';
import { CONTACT_ZONE_Y, PROCESS_ZONE_Y } from '../builders/GearTrainBuilder';

interface CameraRigPose {
  readonly position: THREE.Vector3;
  readonly lookAt: THREE.Vector3;
}

// Ordered keyframes corresponding to continuous stage timeline 0.0 -> 1.0 -> 2.0 -> 3.0 -> 4.0
const DESKTOP_KEYFRAMES: readonly CameraRigPose[] = [
  {
    position: new THREE.Vector3(-1.3, 0.12, 7.6),
    lookAt: new THREE.Vector3(-0.7, 0.05, 0),
  },
  {
    position: new THREE.Vector3(3.15, 0.78, 6.75),
    lookAt: new THREE.Vector3(0.45, 0.0, 0),
  },
  {
    position: new THREE.Vector3(0, SERVICES_ZONE_Y + 3.45, 8.6),
    lookAt: new THREE.Vector3(0, SERVICES_ZONE_Y - 0.15, 0),
  },
  {
    position: new THREE.Vector3(0, PROCESS_ZONE_Y + 0.45, 7.9),
    lookAt: new THREE.Vector3(0, PROCESS_ZONE_Y - 0.15, -0.6),
  },
  {
    position: new THREE.Vector3(-0.9, CONTACT_ZONE_Y + 2.95, 8.1),
    lookAt: new THREE.Vector3(0.85, CONTACT_ZONE_Y - 0.15, -0.8),
  },
];

const MOBILE_KEYFRAMES: readonly CameraRigPose[] = [
  {
    // Hero: Emblem sits at (0, 0, 0); shifting camera down places Emblem centered in the upper open half.
    position: new THREE.Vector3(0, -1.15, 9.6),
    lookAt: new THREE.Vector3(0, -1.25, 0),
  },
  {
    // About: Emblem auto-tilts and explodes right at the exact center (0, 0, 0) of the mobile viewport.
    position: new THREE.Vector3(0, 0.25, 9.2),
    lookAt: new THREE.Vector3(0, 0, 0),
  },
  {
    // Services: Centered straight on the active service cluster hub.
    position: new THREE.Vector3(0, SERVICES_ZONE_Y + 3.6, 10.6),
    lookAt: new THREE.Vector3(0, SERVICES_ZONE_Y, 0),
  },
  {
    // Process: Centered straight on the 3 interlocking gears scaled cleanly for portrait width.
    position: new THREE.Vector3(0, PROCESS_ZONE_Y + 0.15, 11.0),
    lookAt: new THREE.Vector3(0, PROCESS_ZONE_Y, -0.6),
  },
  {
    // Contact: Centered straight on the Golden Radar Beacon (repositioned to x = 0 on mobile).
    position: new THREE.Vector3(0, CONTACT_ZONE_Y + 2.8, 9.8),
    lookAt: new THREE.Vector3(0, CONTACT_ZONE_Y - 0.1, -1.2),
  },
];

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export interface CameraChoreographerController {
  update(
    dt: number,
    stageTimeline: number,
    isMobile: boolean,
    pointerX: number,
    pointerY: number,
    focusedModuleWorldPos: THREE.Vector3 | null,
    selectedModuleId: ServiceModuleId | null,
    reducedMotion: boolean
  ): void;
}

/**
 * Continuously interpolates the 3D camera along the scroll timeline (0.0 -> 4.0)
 * instead of discrete chapter jumps, eliminating scroll jolts across section boundaries.
 */
export function createCameraChoreographer(
  camera: THREE.PerspectiveCamera,
  initialIsMobile = false
): CameraChoreographerController {
  const initialKeyframes = initialIsMobile ? MOBILE_KEYFRAMES : DESKTOP_KEYFRAMES;
  const currentLookAt = initialKeyframes[0].lookAt.clone();
  const desiredPos = new THREE.Vector3();
  const desiredLookAt = new THREE.Vector3();
  const focusPos = new THREE.Vector3();
  const focusLookAt = new THREE.Vector3();

  return {
    update(
      dt: number,
      stageTimeline: number,
      isMobile: boolean,
      pointerX: number,
      pointerY: number,
      focusedModuleWorldPos: THREE.Vector3 | null,
      selectedModuleId: ServiceModuleId | null,
      reducedMotion: boolean
    ): void {
      const keyframes = isMobile ? MOBILE_KEYFRAMES : DESKTOP_KEYFRAMES;
      const clamped = Math.max(0, Math.min(keyframes.length - 1, stageTimeline));
      const idx0 = Math.floor(clamped);
      const idx1 = Math.min(keyframes.length - 1, idx0 + 1);
      const blend = smoothstep(clamped - idx0);

      desiredPos.lerpVectors(keyframes[idx0].position, keyframes[idx1].position, blend);
      desiredLookAt.lerpVectors(keyframes[idx0].lookAt, keyframes[idx1].lookAt, blend);

      // Smoothly blend into the active 3D Service node when near Services (timeline ~ 2.0).
      const serviceProximity = 1 - Math.abs(clamped - 2.0) / 0.45;
      if (serviceProximity > 0 && selectedModuleId && focusedModuleWorldPos) {
        const focusWeight = smoothstep(serviceProximity);
        if (isMobile) {
          // Face the active service sculpture head-on along Z so it stays dead-center on mobile.
          focusPos.set(
            focusedModuleWorldPos.x,
            focusedModuleWorldPos.y + 1.45,
            focusedModuleWorldPos.z + 6.4
          );
          focusLookAt.set(
            focusedModuleWorldPos.x,
            focusedModuleWorldPos.y + 0.15,
            focusedModuleWorldPos.z
          );
        } else {
          focusPos.set(
            focusedModuleWorldPos.x * 1.42,
            focusedModuleWorldPos.y + 1.85,
            focusedModuleWorldPos.z * 1.42 + 4.7
          );
          focusLookAt.set(
            focusedModuleWorldPos.x + 0.95,
            focusedModuleWorldPos.y + 0.2,
            focusedModuleWorldPos.z
          );
        }
        desiredPos.lerp(focusPos, focusWeight);
        desiredLookAt.lerp(focusLookAt, focusWeight);
      }

      const parallaxScale = reducedMotion ? 0.04 : isMobile ? 0.04 : 0.3;
      desiredPos.x += pointerX * parallaxScale;
      desiredPos.y += pointerY * parallaxScale * 0.55;

      const damp = 1 - Math.exp(-6.2 * dt);
      camera.position.lerp(desiredPos, damp);
      currentLookAt.lerp(desiredLookAt, damp);
      camera.lookAt(currentLookAt);
    },
  };
}
