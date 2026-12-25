import * as THREE from 'three';
import type { ServiceModuleId } from '@/domain/types/company.types';
import type { SceneChapterId } from '@/domain/types/scene.types';

export interface InteractionCallbacks {
  readonly onHoverModule: (moduleId: ServiceModuleId | null) => void;
  readonly onSelectModule: (moduleId: ServiceModuleId) => void;
  readonly onEmblemClick: () => void;
  readonly onBeaconClick: () => void;
}

export interface InteractionController {
  readonly pointerNdc: THREE.Vector2;
  readonly dragYaw: number;
  readonly dragPitch: number;
  readonly beaconDragYaw: number;
  readonly beaconDragPitch: number;
  setInteractiveTargets(
    emblemHitbox: THREE.Mesh | null,
    moduleHitboxes: readonly THREE.Mesh[],
    beaconHitbox?: THREE.Mesh | null
  ): void;
  update(dt: number, activeChapter: SceneChapterId): void;
  dispose(): void;
}

/**
 * Throttles 3D hover raycasting to at most once per animation frame and scopes
 * service-module / contact-beacon raycasting strictly to their active chapters.
 */
export function createInteractionController(
  camera: THREE.PerspectiveCamera,
  callbacks: InteractionCallbacks
): InteractionController {
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(0, 0);

  let emblemHitbox: THREE.Mesh | null = null;
  let beaconHitbox: THREE.Mesh | null = null;
  let moduleHitboxes: THREE.Object3D[] = [];
  let lastHoveredModule: ServiceModuleId | null = null;
  let isHoveringBeacon = false;

  let pointerDirty = false;
  let pointerOverUi = false;
  let isDragging = false;
  let isDraggingBeacon = false;
  let touchCandidate = false;
  let touchDownX = 0;
  let touchDownY = 0;
  let dragMovedDistance = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;

  let targetDragYaw = 0;
  let targetDragPitch = 0;
  let currentDragYaw = 0;
  let currentDragPitch = 0;

  let targetBeaconDragYaw = 0;
  let targetBeaconDragPitch = 0;
  let currentBeaconDragYaw = 0;
  let currentBeaconDragPitch = 0;

  function isUiInteractiveTarget(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) {
      return false;
    }
    return Boolean(
      target.closest('button, a, input, select, textarea, summary, [role="button"], [data-ui-panel="true"]')
    );
  }

  function updateNdc(clientX: number, clientY: number): void {
    pointerNdc.x = (clientX / window.innerWidth) * 2 - 1;
    pointerNdc.y = -(clientY / window.innerHeight) * 2 + 1;
  }

  function clearHoverIfNeeded(): void {
    if (lastHoveredModule !== null) {
      lastHoveredModule = null;
      callbacks.onHoverModule(null);
      document.body.style.cursor = '';
    }
    if (isHoveringBeacon) {
      isHoveringBeacon = false;
      if (!isDraggingBeacon) {
        document.body.style.cursor = '';
      }
    }
  }

  function performServiceHoverRaycast(): void {
    if (moduleHitboxes.length === 0) {
      return;
    }
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(moduleHitboxes, false);
    const hitModuleId =
      hits.length > 0 ? (hits[0].object.userData.moduleId as ServiceModuleId | undefined) ?? null : null;

    if (hitModuleId !== lastHoveredModule) {
      lastHoveredModule = hitModuleId;
      callbacks.onHoverModule(hitModuleId);
      document.body.style.cursor = hitModuleId ? 'pointer' : '';
    }
  }

  function performBeaconHoverRaycast(): void {
    if (!beaconHitbox || !beaconHitbox.visible) {
      return;
    }
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObject(beaconHitbox, false);
    const hovering = hits.length > 0;
    if (hovering !== isHoveringBeacon) {
      isHoveringBeacon = hovering;
      document.body.style.cursor = hovering ? 'grab' : '';
    }
  }

  const handlePointerMove = (event: PointerEvent): void => {
    // Never hijack vertical touch scrolling or run hover raycasts on coarse touch pointers.
    if (event.pointerType === 'touch') {
      return;
    }
    updateNdc(event.clientX, event.clientY);

    if (isDragging) {
      const dx = event.clientX - lastPointerX;
      const dy = event.clientY - lastPointerY;
      dragMovedDistance += Math.hypot(dx, dy);
      targetDragYaw += dx * 0.0085;
      targetDragPitch = Math.max(-0.55, Math.min(0.55, targetDragPitch + dy * 0.0055));
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      return;
    }

    if (isDraggingBeacon) {
      const dx = event.clientX - lastPointerX;
      const dy = event.clientY - lastPointerY;
      dragMovedDistance += Math.hypot(dx, dy);
      targetBeaconDragYaw += dx * 0.0095;
      targetBeaconDragPitch = Math.max(
        -0.45,
        Math.min(0.45, targetBeaconDragPitch + dy * 0.005)
      );
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      return;
    }

    pointerOverUi = isUiInteractiveTarget(event.target);
    pointerDirty = true;
  };

  const handlePointerDown = (event: PointerEvent): void => {
    if (event.button !== 0 || isUiInteractiveTarget(event.target)) {
      touchCandidate = false;
      return;
    }

    if (event.pointerType === 'touch') {
      touchCandidate = true;
      touchDownX = event.clientX;
      touchDownY = event.clientY;
      return;
    }

    updateNdc(event.clientX, event.clientY);
    raycaster.setFromCamera(pointerNdc, camera);

    if (emblemHitbox && emblemHitbox.visible) {
      const emblemHits = raycaster.intersectObject(emblemHitbox, false);
      if (emblemHits.length > 0) {
        isDragging = true;
        dragMovedDistance = 0;
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
        return;
      }
    }

    if (beaconHitbox && beaconHitbox.visible) {
      const beaconHits = raycaster.intersectObject(beaconHitbox, false);
      if (beaconHits.length > 0) {
        isDraggingBeacon = true;
        dragMovedDistance = 0;
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
        document.body.style.cursor = 'grabbing';
      }
    }
  };

  const handlePointerUp = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') {
      const wasShortTap =
        touchCandidate &&
        Math.hypot(event.clientX - touchDownX, event.clientY - touchDownY) < 9;
      touchCandidate = false;

      if (!wasShortTap || isUiInteractiveTarget(event.target)) {
        return;
      }

      updateNdc(event.clientX, event.clientY);
      raycaster.setFromCamera(pointerNdc, camera);

      if (moduleHitboxes.length > 0) {
        const moduleHits = raycaster.intersectObjects(moduleHitboxes, false);
        if (moduleHits.length > 0) {
          const moduleId = moduleHits[0].object.userData.moduleId as ServiceModuleId | undefined;
          if (moduleId) {
            callbacks.onSelectModule(moduleId);
            pointerNdc.set(0, 0);
            return;
          }
        }
      }

      if (emblemHitbox && emblemHitbox.visible) {
        const emblemHits = raycaster.intersectObject(emblemHitbox, false);
        if (emblemHits.length > 0) {
          callbacks.onEmblemClick();
          pointerNdc.set(0, 0);
          return;
        }
      }

      if (beaconHitbox && beaconHitbox.visible) {
        const beaconHits = raycaster.intersectObject(beaconHitbox, false);
        if (beaconHits.length > 0) {
          callbacks.onBeaconClick();
        }
      }

      // Reset NDC so mobile lighting/camera parallax never sticks offset after a tap.
      pointerNdc.set(0, 0);
      return;
    }

    const wasTap = dragMovedDistance < 9;
    const wasDraggingEmblem = isDragging;
    const wasDraggingContactBeacon = isDraggingBeacon;
    isDragging = false;
    isDraggingBeacon = false;

    if (wasDraggingContactBeacon) {
      document.body.style.cursor = isHoveringBeacon ? 'grab' : '';
    }

    if (isUiInteractiveTarget(event.target)) {
      return;
    }

    updateNdc(event.clientX, event.clientY);
    raycaster.setFromCamera(pointerNdc, camera);

    if (moduleHitboxes.length > 0) {
      const moduleHits = raycaster.intersectObjects(moduleHitboxes, false);
      if (moduleHits.length > 0) {
        const moduleId = moduleHits[0].object.userData.moduleId as ServiceModuleId | undefined;
        if (moduleId) {
          callbacks.onSelectModule(moduleId);
          return;
        }
      }
    }

    if (wasDraggingEmblem && wasTap) {
      callbacks.onEmblemClick();
      return;
    }

    if (wasDraggingContactBeacon && wasTap) {
      callbacks.onBeaconClick();
    }
  };

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerdown', handlePointerDown, { passive: true });
  window.addEventListener('pointerup', handlePointerUp, { passive: true });

  return {
    pointerNdc,
    get dragYaw(): number {
      return currentDragYaw;
    },
    get dragPitch(): number {
      return currentDragPitch;
    },
    get beaconDragYaw(): number {
      return currentBeaconDragYaw;
    },
    get beaconDragPitch(): number {
      return currentBeaconDragPitch;
    },
    setInteractiveTargets(
      nextEmblem: THREE.Mesh | null,
      nextModules: readonly THREE.Mesh[],
      nextBeacon: THREE.Mesh | null = null
    ): void {
      emblemHitbox = nextEmblem;
      moduleHitboxes = [...nextModules];
      beaconHitbox = nextBeacon;
    },
    update(dt: number, activeChapter: SceneChapterId): void {
      const damp = 1 - Math.exp(-5 * dt);
      if (!isDragging) {
        targetDragYaw *= Math.exp(-0.55 * dt);
        targetDragPitch *= Math.exp(-0.9 * dt);
      }
      currentDragYaw += (targetDragYaw - currentDragYaw) * damp;
      currentDragPitch += (targetDragPitch - currentDragPitch) * damp;

      if (!isDraggingBeacon) {
        targetBeaconDragYaw *= Math.exp(-0.65 * dt);
        targetBeaconDragPitch *= Math.exp(-1.1 * dt);
      }
      currentBeaconDragYaw += (targetBeaconDragYaw - currentBeaconDragYaw) * damp;
      currentBeaconDragPitch += (targetBeaconDragPitch - currentBeaconDragPitch) * damp;

      if (activeChapter !== 'services' && activeChapter !== 'contact') {
        clearHoverIfNeeded();
        pointerDirty = false;
        return;
      }

      if (pointerDirty) {
        pointerDirty = false;
        if (pointerOverUi) {
          clearHoverIfNeeded();
        } else if (activeChapter === 'services') {
          if (isHoveringBeacon) {
            isHoveringBeacon = false;
            document.body.style.cursor = '';
          }
          performServiceHoverRaycast();
        } else if (activeChapter === 'contact') {
          if (lastHoveredModule !== null) {
            lastHoveredModule = null;
            callbacks.onHoverModule(null);
          }
          performBeaconHoverRaycast();
        }
      }
    },
    dispose(): void {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.body.style.cursor = '';
    },
  };
}
