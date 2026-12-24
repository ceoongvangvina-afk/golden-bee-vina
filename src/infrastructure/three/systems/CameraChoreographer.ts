import * as THREE from 'three';
import type { ServiceModuleId } from '@/domain/types/company.types';
import type { SceneChapterId } from '@/domain/types/scene.types';
import { SERVICES_ZONE_Y } from '../builders/ServiceClusterBuilder';
import { CONTACT_ZONE_Y, PROCESS_ZONE_Y } from '../builders/GearTrainBuilder';

interface CameraRigPose {
  readonly position: THREE.Vector3;
  readonly lookAt: THREE.Vector3;
}

const DESKTOP_POSES: Readonly<Record<SceneChapterId, CameraRigPose>> = {
  hero: {
    position: new THREE.Vector3(-1.3, 0.12, 7.6),
    lookAt: new THREE.Vector3(-0.7, 0.05, 0),
  },
  about: {
    position: new THREE.Vector3(3.15, 0.78, 6.75),
    lookAt: new THREE.Vector3(0.45, 0.0, 0),
  },
  services: {
    position: new THREE.Vector3(0, SERVICES_ZONE_Y + 3.45, 8.6),
    lookAt: new THREE.Vector3(0, SERVICES_ZONE_Y - 0.15, 0),
  },
  process: {
    position: new THREE.Vector3(0, PROCESS_ZONE_Y + 0.45, 7.9),
    lookAt: new THREE.Vector3(0, PROCESS_ZONE_Y - 0.15, -0.6),
  },
  contact: {
    position: new THREE.Vector3(-0.9, CONTACT_ZONE_Y + 2.95, 8.1),
    lookAt: new THREE.Vector3(0.85, CONTACT_ZONE_Y - 0.15, -0.8),
  },
};

const MOBILE_POSES: Readonly<Record<SceneChapterId, CameraRigPose>> = {
  hero: {
    position: new THREE.Vector3(0, 0.65, 9.8),
    lookAt: new THREE.Vector3(0, -0.45, 0),
  },
  about: {
    position: new THREE.Vector3(2.2, 0.95, 9.4),
    lookAt: new THREE.Vector3(0, -0.2, 0),
  },
  services: {
    position: new THREE.Vector3(0, SERVICES_ZONE_Y + 4.4, 10.8),
    lookAt: new THREE.Vector3(0, SERVICES_ZONE_Y - 0.2, 0),
  },
  process: {
    position: new THREE.Vector3(0, PROCESS_ZONE_Y + 0.7, 10.6),
    lookAt: new THREE.Vector3(0, PROCESS_ZONE_Y - 0.2, -0.6),
  },
  contact: {
    position: new THREE.Vector3(0.4, CONTACT_ZONE_Y + 3.2, 9.8),
    lookAt: new THREE.Vector3(1.1, CONTACT_ZONE_Y - 0.2, -1.0),
  },
};

export interface CameraChoreographerController {
  update(
    dt: number,
    chapter: SceneChapterId,
    isMobile: boolean,
    pointerX: number,
    pointerY: number,
    focusedModuleWorldPos: THREE.Vector3 | null,
    selectedModuleId: ServiceModuleId | null,
    reducedMotion: boolean
  ): void;
}

export function createCameraChoreographer(
  camera: THREE.PerspectiveCamera
): CameraChoreographerController {
  const currentLookAt = new THREE.Vector3(-0.7, 0.05, 0);
  const desiredPos = new THREE.Vector3();
  const desiredLookAt = new THREE.Vector3();

  return {
    update(
      dt: number,
      chapter: SceneChapterId,
      isMobile: boolean,
      pointerX: number,
      pointerY: number,
      focusedModuleWorldPos: THREE.Vector3 | null,
      selectedModuleId: ServiceModuleId | null,
      reducedMotion: boolean
    ): void {
      const table = isMobile ? MOBILE_POSES : DESKTOP_POSES;
      const basePose = table[chapter];

      if (chapter === 'services' && selectedModuleId && focusedModuleWorldPos) {
        const radialOffset = new THREE.Vector3(
          focusedModuleWorldPos.x * 0.42,
          1.85,
          focusedModuleWorldPos.z * 0.42 + (isMobile ? 5.8 : 4.7)
        );
        desiredPos.copy(focusedModuleWorldPos).add(radialOffset);
        desiredLookAt.copy(focusedModuleWorldPos).add(
          new THREE.Vector3(isMobile ? 0 : 0.95, 0.2, 0)
        );
      } else {
        desiredPos.copy(basePose.position);
        desiredLookAt.copy(basePose.lookAt);
      }

      const parallaxScale = reducedMotion ? 0.08 : 0.34;
      desiredPos.x += pointerX * parallaxScale;
      desiredPos.y += pointerY * parallaxScale * 0.6;

      const damp = 1 - Math.exp(-4.2 * dt);
      camera.position.lerp(desiredPos, damp);
      currentLookAt.lerp(desiredLookAt, damp);
      camera.lookAt(currentLookAt);
    },
  };
}
