import * as THREE from 'three';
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
    // Services: Elevated panoramic angle frames the 360-degree rotating turntable cleanly above the horizontal ribbon.
    position: new THREE.Vector3(0, SERVICES_ZONE_Y + 2.45, 8.35),
    lookAt: new THREE.Vector3(0, SERVICES_ZONE_Y - 0.72, 1.05),
  },
  {
    position: new THREE.Vector3(0, PROCESS_ZONE_Y + 0.35, 8.15),
    lookAt: new THREE.Vector3(0, PROCESS_ZONE_Y - 0.05, -0.6),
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
    // Services: Centered straight on the rotating 3D service turntable above/behind the swipeable mobile cards.
    position: new THREE.Vector3(0, SERVICES_ZONE_Y + 2.55, 9.5),
    lookAt: new THREE.Vector3(0, SERVICES_ZONE_Y - 0.55, 0.85),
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
    aboutProgress: number,
    serviceProgress: number,
    processProgress: number,
    isMobile: boolean,
    pointerX: number,
    pointerY: number,
    reducedMotion: boolean
  ): void;
}

/**
 * Continuously interpolates the 3D camera along the scroll timeline (0.0 -> 4.0) with subtle
 * Steadicam orbital breathing inside About, Services, and Process for organic spatial flow.
 */
export function createCameraChoreographer(
  camera: THREE.PerspectiveCamera,
  initialIsMobile = false
): CameraChoreographerController {
  const initialKeyframes = initialIsMobile ? MOBILE_KEYFRAMES : DESKTOP_KEYFRAMES;
  const currentLookAt = initialKeyframes[0].lookAt.clone();
  const desiredPos = new THREE.Vector3();
  const desiredLookAt = new THREE.Vector3();

  return {
    update(
      dt: number,
      stageTimeline: number,
      aboutProgress: number,
      serviceProgress: number,
      processProgress: number,
      isMobile: boolean,
      pointerX: number,
      pointerY: number,
      reducedMotion: boolean
    ): void {
      const keyframes = isMobile ? MOBILE_KEYFRAMES : DESKTOP_KEYFRAMES;
      const clamped = Math.max(0, Math.min(keyframes.length - 1, stageTimeline));
      const idx0 = Math.floor(clamped);
      const idx1 = Math.min(keyframes.length - 1, idx0 + 1);
      const blend = smoothstep(clamped - idx0);
      const motionScale = reducedMotion ? 0.12 : 1.0;

      desiredPos.lerpVectors(keyframes[idx0].position, keyframes[idx1].position, blend);
      desiredLookAt.lerpVectors(keyframes[idx0].lookAt, keyframes[idx1].lookAt, blend);

      // Subtle Steadicam arc inside About (timeline ~ 1.0): breathes smoothly as user reads the 4 pillars.
      const aboutWeight = smoothstep(1 - Math.abs(clamped - 1.0) / 0.55);
      if (aboutWeight > 0.001) {
        const arc = Math.sin(aboutProgress * Math.PI);
        if (!isMobile) {
          desiredPos.x += Math.sin(aboutProgress * Math.PI * 1.5) * 0.42 * aboutWeight * motionScale;
        }
        desiredPos.y += (arc * 0.24 - aboutProgress * 0.16) * aboutWeight * motionScale;
        desiredPos.z += (-arc * 0.32) * aboutWeight * motionScale;
      }

      // Subtle breathing lift inside Services turntable (timeline ~ 2.0) synced to horizontal orbital glide.
      const serviceWeight = smoothstep(1 - Math.abs(clamped - 2.0) / 0.55);
      if (serviceWeight > 0.001) {
        const wave = Math.sin(serviceProgress * Math.PI * 3);
        desiredPos.y += wave * 0.14 * serviceWeight * motionScale;
        desiredPos.z += Math.sin(serviceProgress * Math.PI) * -0.26 * serviceWeight * motionScale;
      }

      // Gentle diagonal tracking across Process's 3 meshed gears (Left -> Center -> Right on Desktop).
      const processWeight = smoothstep(1 - Math.abs(clamped - 3.0) / 0.55);
      if (processWeight > 0.001) {
        const centered = processProgress - 0.5;
        if (!isMobile) {
          desiredPos.x += centered * 1.45 * processWeight * motionScale;
          desiredLookAt.x += centered * 0.85 * processWeight * motionScale;
          desiredPos.y += -centered * 0.42 * processWeight * motionScale;
        } else {
          desiredPos.z += -Math.sin(processProgress * Math.PI) * 0.35 * processWeight * motionScale;
        }
      }

      const parallaxScale = reducedMotion ? 0.04 : isMobile ? 0.04 : 0.28;
      desiredPos.x += pointerX * parallaxScale;
      desiredPos.y += pointerY * parallaxScale * 0.55;

      const damp = 1 - Math.exp(-5.8 * dt);
      camera.position.lerp(desiredPos, damp);
      currentLookAt.lerp(desiredLookAt, damp);
      camera.lookAt(currentLookAt);
    },
  };
}
