import * as THREE from 'three';
import type { ContactChannelMode, ContactRegionId } from '@/domain/types/scene.types';
import type { GoldenBeeMaterialSet } from '../materials/goldenBeeMaterials';

export const PROCESS_ZONE_Y = -22.5;
export const CONTACT_ZONE_Y = -33.0;

export interface GearTrainController {
  readonly group: THREE.Group;
  triggerTorqueBoost(): void;
  update(
    elapsed: number,
    dt: number,
    processProgress: number,
    scrollVelocity: number,
    reducedMotion: boolean
  ): void;
  dispose(): void;
}

function createSolidGearGeometry(
  pitchRadius: number,
  teeth: number,
  boreRadius: number,
  depth: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const toothHeight = 0.24;
  const rOuter = pitchRadius + toothHeight * 0.55;
  const rRoot = pitchRadius - toothHeight * 0.45;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.2;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.68;
    const a4 = a0 + step * 0.8;

    if (i === 0) {
      shape.moveTo(Math.cos(a0) * rRoot, Math.sin(a0) * rRoot);
    } else {
      shape.lineTo(Math.cos(a0) * rRoot, Math.sin(a0) * rRoot);
    }
    shape.lineTo(Math.cos(a1) * rRoot, Math.sin(a1) * rRoot);
    shape.lineTo(Math.cos(a2) * rOuter, Math.sin(a2) * rOuter);
    shape.lineTo(Math.cos(a3) * rOuter, Math.sin(a3) * rOuter);
    shape.lineTo(Math.cos(a4) * rRoot, Math.sin(a4) * rRoot);
  }
  shape.closePath();

  const bore = new THREE.Path();
  bore.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

/**
 * Three kinematically meshed 3D industrial gears visualizing the synchronized
 * placement flow: Employers (Gear 0) <-> Golden Bee Center (Gear 1) <-> Candidates (Gear 2).
 */
export function createGearTrain(materials: GoldenBeeMaterialSet): GearTrainController {
  const group = new THREE.Group();
  group.name = 'process-gear-train';
  group.position.set(0, PROCESS_ZONE_Y + 0.15, -0.6);
  group.rotation.x = 0.14;
  group.rotation.y = -0.08;

  const geometries: THREE.BufferGeometry[] = [];
  const clonedMaterials: THREE.MeshStandardMaterial[] = [];

  const rLeft = 1.55;
  const rCenter = 1.2;
  const rRight = 1.55;
  const teethLeft = 16;
  const teethCenter = 12;
  const teethRight = 16;

  const specs = [
    {
      radius: rLeft,
      teeth: teethLeft,
      x: -(rLeft + rCenter) + 0.05,
      y: 0.55,
      baseMat: materials.navySteel,
    },
    {
      radius: rCenter,
      teeth: teethCenter,
      x: 0,
      y: 0,
      baseMat: materials.satinGold,
    },
    {
      radius: rRight,
      teeth: teethRight,
      x: rCenter + rRight - 0.05,
      y: -0.55,
      baseMat: materials.navySteel,
    },
  ] as const;

  const gearMeshes: THREE.Mesh[] = [];
  const hubRings: THREE.Mesh[] = [];

  for (const spec of specs) {
    const gearGeo = createSolidGearGeometry(spec.radius, spec.teeth, spec.radius * 0.36, 0.34);
    const hubGeo = new THREE.TorusGeometry(spec.radius * 0.44, 0.045, 14, 48);
    geometries.push(gearGeo, hubGeo);

    const mat = spec.baseMat.clone();
    const hubMat = materials.brightGold.clone();
    clonedMaterials.push(mat, hubMat);

    const gearMesh = new THREE.Mesh(gearGeo, mat);
    gearMesh.position.set(spec.x, spec.y, 0);

    const hubRing = new THREE.Mesh(hubGeo, hubMat);
    hubRing.position.set(spec.x, spec.y, 0.22);

    group.add(gearMesh, hubRing);
    gearMeshes.push(gearMesh);
    hubRings.push(hubRing);
  }

  let crankAngle = 0;
  let idleAngle = 0;
  let torqueBoost = 0;

  const gaussian = (x: number, center: number, spread: number): number => {
    const d = x - center;
    return Math.exp(-(d * d) / (2 * spread * spread));
  };

  return {
    group,
    triggerTorqueBoost(): void {
      torqueBoost = 1.0;
    },
    update(
      elapsed: number,
      dt: number,
      processProgress: number,
      scrollVelocity: number,
      reducedMotion: boolean
    ): void {
      const motionScale = reducedMotion ? 0.15 : 1.0;
      const damp = 1 - Math.exp(-5.6 * dt);
      const clampedProgress = Math.max(0, Math.min(1, processProgress));

      torqueBoost = Math.max(0, torqueBoost - dt * 1.35);

      // Direct mechanical crank coupling: scrolling through Process literally drives the 3 meshed gears
      // in exact 16 : 12 : 16 tooth ratio with flywheel inertia and a gentle idle pulse.
      const targetCrank = clampedProgress * Math.PI * 3.4 * motionScale;
      crankAngle += (targetCrank - crankAngle) * damp;
      idleAngle += (0.14 + torqueBoost * 2.1) * motionScale * dt;

      const totalAngle = crankAngle + idleAngle;

      gearMeshes[0].rotation.z = totalAngle;
      gearMeshes[1].rotation.z = -totalAngle * (teethLeft / teethCenter) + Math.PI / teethCenter;
      gearMeshes[2].rotation.z = totalAngle * (teethLeft / teethRight);

      group.position.y = PROCESS_ZONE_Y + Math.sin(elapsed * 0.9) * 0.08 * motionScale;

      // Continuous molten-gold energy transfer wave from Gear 0 -> Gear 1 -> Gear 2 + scroll energy.
      const centers = [0.22, 0.52, 0.82] as const;
      const kineticGlow = Math.min(0.45, Math.abs(scrollVelocity) * 0.55);

      for (let i = 0; i < 3; i++) {
        const wave = gaussian(clampedProgress, centers[i], 0.22);
        const gearMat = gearMeshes[i].material as THREE.MeshStandardMaterial;
        const hubMat = hubRings[i].material as THREE.MeshStandardMaterial;

        const baseGear = i === 1 ? 0.3 : 0.2;
        const targetGearEmissive = baseGear + wave * 0.65 + kineticGlow * 0.25 + torqueBoost * 0.45;
        const targetHubEmissive = 0.35 + wave * 1.55 + kineticGlow * 0.55 + torqueBoost * 0.9;

        gearMat.emissiveIntensity += (targetGearEmissive - gearMat.emissiveIntensity) * damp;
        hubMat.emissiveIntensity += (targetHubEmissive - hubMat.emissiveIntensity) * damp;
      }
    },
    dispose(): void {
      for (const geo of geometries) {
        geo.dispose();
      }
      for (const mat of clonedMaterials) {
        mat.dispose();
      }
    },
  };
}

export interface LocationBeaconController {
  readonly group: THREE.Group;
  readonly hitboxMesh: THREE.Mesh;
  triggerRadarPing(): void;
  update(
    elapsed: number,
    dt: number,
    activeChannel: ContactChannelMode,
    activeRegion: ContactRegionId,
    pointerX: number,
    pointerY: number,
    dragYaw: number,
    dragPitch: number,
    reducedMotion: boolean
  ): void;
  dispose(): void;
}

interface HexTerrainTile {
  readonly x: number;
  readonly z: number;
  readonly dist: number;
  readonly baseHeight: number;
  currentHeight: number;
}

const REGION_FOCUS_COORDS: Readonly<
  Record<ContactRegionId, { readonly x: number; readonly z: number; readonly tiltX: number; readonly tiltZ: number }>
> = {
  'dong-nai': { x: 0, z: 0, tiltX: 0.42, tiltZ: 0 },
  hcm: { x: -2.05, z: 1.05, tiltX: 0.47, tiltZ: 0.14 },
  'binh-duong': { x: -1.35, z: -1.8, tiltX: 0.34, tiltZ: 0.12 },
};

/**
 * Interactive 3D topographic hexagonal relief & pulsing Golden Radar Beacon:
 * responds dynamically to cursor movement, channel hover modes, regional clicks,
 * and direct click-to-shockwave / drag-to-orbit inspection.
 */
export function createLocationBeacon(
  materials: GoldenBeeMaterialSet
): LocationBeaconController {
  const group = new THREE.Group();
  group.name = 'dong-nai-location-beacon';
  group.position.set(1.8, CONTACT_ZONE_Y - 0.9, -1.2);
  group.rotation.x = 0.42;

  const geometries: THREE.BufferGeometry[] = [];
  const extraMaterials: THREE.Material[] = [];

  // Dynamic hexagonal terrain relief platter via single InstancedMesh draw call.
  const tileGeo = new THREE.CylinderGeometry(0.42, 0.44, 0.32, 6);
  geometries.push(tileGeo);

  const terrainMat = materials.hexDark.clone();
  terrainMat.color.set('#ffffff');
  extraMaterials.push(terrainMat);

  const tiles: HexTerrainTile[] = [];
  const ringRadius = 5;
  for (let q = -ringRadius; q <= ringRadius; q++) {
    for (let r = -ringRadius; r <= ringRadius; r++) {
      const s = -q - r;
      if (Math.max(Math.abs(q), Math.abs(r), Math.abs(s)) > ringRadius) {
        continue;
      }
      const x = 0.78 * (1.5 * q);
      const z = 0.78 * ((Math.sqrt(3) / 2) * q + Math.sqrt(3) * r);
      const dist = Math.hypot(x, z);
      const baseHeight = Math.max(
        0.14,
        0.82 * Math.exp(-dist * 0.28) + 0.14 * Math.cos(dist * 1.4)
      );
      tiles.push({ x, z, dist, baseHeight, currentHeight: baseHeight });
    }
  }

  const terrainInstanced = new THREE.InstancedMesh(tileGeo, terrainMat, tiles.length);
  terrainInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const baseTileColor = new THREE.Color('#142542');
  const warmTileColor = new THREE.Color('#dea635');
  const hotTileColor = new THREE.Color('#ffe08c');
  const workingColor = new THREE.Color();
  const dummy = new THREE.Object3D();

  tiles.forEach((tile, idx) => {
    dummy.position.set(tile.x, tile.baseHeight * 0.5 - 0.4, tile.z);
    dummy.scale.set(1, tile.baseHeight * 1.4, 1);
    dummy.updateMatrix();
    terrainInstanced.setMatrixAt(idx, dummy.matrix);
    terrainInstanced.setColorAt(idx, baseTileColor);
  });
  terrainInstanced.instanceMatrix.needsUpdate = true;
  if (terrainInstanced.instanceColor) {
    terrainInstanced.instanceColor.needsUpdate = true;
  }
  group.add(terrainInstanced);

  // Central Golden Spire Pin at Long Duc, Binh An, Dong Nai.
  const spireGeo = new THREE.ConeGeometry(0.24, 1.45, 6);
  spireGeo.rotateX(Math.PI);
  const orbGeo = new THREE.OctahedronGeometry(0.32, 0);
  const beamGeo = new THREE.CylinderGeometry(0.03, 0.03, 3.6, 12);
  geometries.push(spireGeo, orbGeo, beamGeo);

  const beamMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#f5c75d'),
    transparent: true,
    opacity: 0.36,
  });
  extraMaterials.push(beamMat);

  const spire = new THREE.Mesh(spireGeo, materials.brightGold);
  spire.position.y = 1.15;
  const orb = new THREE.Mesh(orbGeo, materials.emissiveAmber);
  orb.position.y = 2.15;
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.y = 2.4;
  group.add(spire, orb, beam);

  // Expanding concentric golden radar pulse rings.
  const radarRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phaseOffset: number }[] = [];
  const ringGeo = new THREE.RingGeometry(0.45, 0.52, 48);
  ringGeo.rotateX(-Math.PI / 2);
  geometries.push(ringGeo);

  for (let i = 0; i < 3; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#f5c75d'),
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    });
    extraMaterials.push(rMat);
    const rMesh = new THREE.Mesh(ringGeo, rMat);
    rMesh.position.y = 0.55;
    group.add(rMesh);
    radarRings.push({ mesh: rMesh, mat: rMat, phaseOffset: i / 3 });
  }

  // Invisible interactive hitbox enabling direct click-to-shockwave & drag-to-orbit on desktop.
  const hitboxGeo = new THREE.SphereGeometry(4.1, 18, 18);
  const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
  geometries.push(hitboxGeo);
  extraMaterials.push(hitboxMat);
  const hitboxMesh = new THREE.Mesh(hitboxGeo, hitboxMat);
  hitboxMesh.position.y = 0.65;
  hitboxMesh.userData = { kind: 'beacon' };
  group.add(hitboxMesh);

  let pingBoost = 0;
  let shockAge = 99;
  let radarTime = 0;
  let regionFocusX = 0;
  let regionFocusZ = 0;
  let currentRotX = 0.42;
  let currentRotZ = 0;
  let currentBeamScaleY = 1;

  return {
    group,
    hitboxMesh,
    triggerRadarPing(): void {
      pingBoost = 1.0;
      shockAge = 0;
    },
    update(
      elapsed: number,
      dt: number,
      activeChannel: ContactChannelMode,
      activeRegion: ContactRegionId,
      pointerX: number,
      pointerY: number,
      dragYaw: number,
      dragPitch: number,
      reducedMotion: boolean
    ): void {
      const motionScale = reducedMotion ? 0.2 : 1.0;
      const damp = 1 - Math.exp(-5.8 * dt);

      pingBoost = Math.max(0, pingBoost - dt * 1.05);
      shockAge += dt;

      // Channel-specific 3D signal signatures:
      // - hotline: crisp rapid radar pulse & fast orb spin
      // - email: elongated vertical light transmission beam
      // - office: elevated central HQ topographic lock & expanded map rings
      const isHotline = activeChannel === 'hotline';
      const isEmail = activeChannel === 'email';
      const isOffice = activeChannel === 'office';

      const radarSpeed =
        0.32 + pingBoost * 0.78 + (isHotline ? 0.52 : isOffice ? 0.22 : isEmail ? 0.14 : 0);
      radarTime += dt * radarSpeed * motionScale;

      const regionMeta = REGION_FOCUS_COORDS[activeRegion];
      regionFocusX += (regionMeta.x - regionFocusX) * damp;
      regionFocusZ += (regionMeta.z - regionFocusZ) * damp;

      // Platter smoothly tilts toward active region, cursor position, and user drag orbit.
      const targetRotX =
        regionMeta.tiltX + dragPitch * 0.7 - pointerY * 0.14 * motionScale;
      const targetRotZ =
        regionMeta.tiltZ - pointerX * 0.12 * motionScale;
      currentRotX += (targetRotX - currentRotX) * damp;
      currentRotZ += (targetRotZ - currentRotZ) * damp;

      group.rotation.x = currentRotX;
      group.rotation.z = currentRotZ;
      group.rotation.y = elapsed * 0.07 * motionScale + dragYaw;

      // Spire Orb & Vertical Light Beam respond cleanly to active hover channel & click ping.
      const orbSpin = 0.9 + pingBoost * 2.4 + (isHotline ? 2.1 : isEmail ? 1.2 : 0.4);
      orb.rotation.y += orbSpin * dt * motionScale;
      orb.position.y =
        2.15 +
        Math.sin(elapsed * (isHotline ? 4.4 : 2.1)) * 0.14 * motionScale +
        pingBoost * 0.28 +
        (isEmail ? 0.22 : 0);
      orb.scale.setScalar(1 + pingBoost * 0.3 + (isHotline ? 0.18 : 0));

      const targetBeamScaleY = isEmail ? 1.48 : isHotline ? 1.22 : 1.0 + pingBoost * 0.25;
      currentBeamScaleY += (targetBeamScaleY - currentBeamScaleY) * damp;
      beam.scale.set(1 + (isEmail ? 0.45 : 0), currentBeamScaleY, 1 + (isEmail ? 0.45 : 0));
      beamMat.opacity =
        0.36 + pingBoost * 0.42 + (isEmail ? 0.36 : isHotline ? 0.22 : isOffice ? 0.15 : 0);

      // Map normalized cursor NDC onto local platter XZ space for live terrain ripple.
      const ptrLocalX = pointerX * 3.6;
      const ptrLocalZ = -pointerY * 3.1;
      const shockFront = shockAge * 6.8;

      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i];

        const ptrDist = Math.hypot(tile.x - ptrLocalX, tile.z - ptrLocalZ);
        const ptrRipple = Math.max(0, 1 - ptrDist / 2.2) * 0.56 * motionScale;

        const regDist = Math.hypot(tile.x - regionFocusX, tile.z - regionFocusZ);
        const regLift = Math.max(0, 1 - regDist / 2.3) * 0.48;

        const officeLockLift =
          isOffice ? Math.max(0, 1 - tile.dist / 2.2) * 0.44 : 0;

        let shockLift = 0;
        if (shockAge < 2.2) {
          const ringDelta = Math.abs(tile.dist - shockFront);
          if (ringDelta < 1.35) {
            const fade = Math.max(0, 1 - shockAge / 2.2);
            shockLift = (1 - ringDelta / 1.35) * 0.95 * fade * motionScale;
          }
        }

        const ambientBreath =
          Math.sin(elapsed * 1.4 + tile.dist * 0.9) * 0.05 * motionScale;
        const targetHeight =
          tile.baseHeight + ambientBreath + ptrRipple + regLift + officeLockLift + shockLift;
        tile.currentHeight += (targetHeight - tile.currentHeight) * damp;

        dummy.position.set(tile.x, tile.currentHeight * 0.5 - 0.4, tile.z);
        dummy.scale.set(1, tile.currentHeight * 1.4, 1);
        dummy.updateMatrix();
        terrainInstanced.setMatrixAt(i, dummy.matrix);

        const glowStrength = Math.min(
          1,
          Math.max(0, ptrRipple * 1.15 + regLift * 1.2 + officeLockLift * 1.3 + shockLift * 1.4)
        );
        if (glowStrength > 0.55) {
          workingColor
            .copy(warmTileColor)
            .lerp(hotTileColor, Math.min(1, (glowStrength - 0.55) / 0.45));
        } else {
          workingColor.copy(baseTileColor).lerp(warmTileColor, glowStrength / 0.55);
        }
        terrainInstanced.setColorAt(i, workingColor);
      }

      terrainInstanced.instanceMatrix.needsUpdate = true;
      if (terrainInstanced.instanceColor) {
        terrainInstanced.instanceColor.needsUpdate = true;
      }

      const maxRingScale = isOffice ? 7.6 : isHotline ? 7.0 : 6.5;
      for (const ring of radarRings) {
        const cycle = (radarTime + ring.phaseOffset) % 1;
        const scale = 1 + cycle * maxRingScale;
        ring.mesh.scale.set(scale, 1, scale);
        ring.mat.opacity =
          (1 - cycle) * (0.62 + pingBoost * 0.34 + (isHotline || isOffice ? 0.16 : 0));
      }
    },
    dispose(): void {
      for (const geo of geometries) {
        geo.dispose();
      }
      for (const mat of extraMaterials) {
        mat.dispose();
      }
    },
  };
}
