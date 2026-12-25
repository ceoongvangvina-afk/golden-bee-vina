import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import type { EmblemLayerId } from '@/domain/types/scene.types';
import type { GoldenBeeMaterialSet } from '../materials/goldenBeeMaterials';

const EMBLEM_CENTER_X = 639;
const EMBLEM_CENTER_Y = 483;
const SVG_SCALE = 0.0052;
const THORAX_SVG_X = 639;
const THORAX_SVG_Y = 441;

interface WingPivot {
  readonly group: THREE.Group;
  readonly side: 'left' | 'right';
  readonly tier: 'upper' | 'lower';
}

export interface GoldenBeeEmblemController {
  readonly rootGroup: THREE.Group;
  readonly hitboxMesh: THREE.Mesh;
  update(
    elapsed: number,
    dt: number,
    explodeTarget: number,
    aboutProgressTarget: number,
    scrollVelocity: number,
    highlightedLayer: EmblemLayerId,
    reducedMotion: boolean,
    pulseBoost: number,
    dragYaw: number,
    dragPitch: number,
    pointerX: number,
    pointerY: number
  ): void;
  dispose(): void;
}

function normalizeSvgShape(
  rawShape: THREE.Shape,
  originX: number,
  originY: number,
  scale: number
): THREE.Shape {
  const outerRaw = rawShape.getPoints(10);
  const outerPts = outerRaw.map(
    (p) => new THREE.Vector2((p.x - originX) * scale, (originY - p.y) * scale)
  );
  // Flipping Y reverses winding; ensure CCW outer boundary for outward-facing PBR normals.
  if (THREE.ShapeUtils.isClockWise(outerPts)) {
    outerPts.reverse();
  }

  const normalized = new THREE.Shape(outerPts);

  for (const hole of rawShape.holes) {
    const holePts = hole
      .getPoints(8)
      .map((p) => new THREE.Vector2((p.x - originX) * scale, (originY - p.y) * scale));
    if (!THREE.ShapeUtils.isClockWise(holePts)) {
      holePts.reverse();
    }
    normalized.holes.push(new THREE.Path(holePts));
  }

  return normalized;
}

function computeShapeCentroidSvg(shape: THREE.Shape): { x: number; y: number } {
  const pts = shape.getPoints(8);
  if (pts.length === 0) {
    return { x: EMBLEM_CENTER_X, y: EMBLEM_CENTER_Y };
  }
  let sumX = 0;
  let sumY = 0;
  for (const p of pts) {
    sumX += p.x;
    sumY += p.y;
  }
  return { x: sumX / pts.length, y: sumY / pts.length };
}

function resolveGroupId(node: Element | null): string {
  let current: Element | null = node;
  while (current) {
    const id = current.getAttribute('id');
    if (
      id === 'gear-and-factory' ||
      id === 'bee-body' ||
      id === 'bee-accents' ||
      id === 'wordmark'
    ) {
      return id;
    }
    current = current.parentElement;
  }
  return '';
}

export async function buildGoldenBeeEmblem(
  svgUrl: string,
  materials: GoldenBeeMaterialSet
): Promise<GoldenBeeEmblemController> {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'golden-bee-emblem-root';

  const emblemPivot = new THREE.Group();
  rootGroup.add(emblemPivot);

  const gearLayerGroup = new THREE.Group();
  const beeLayerGroup = new THREE.Group();
  const factoryBaseGroup = new THREE.Group();

  emblemPivot.add(factoryBaseGroup);
  emblemPivot.add(gearLayerGroup);
  emblemPivot.add(beeLayerGroup);

  const disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] } = {
    geometries: [],
    materials: [],
  };
  const wingPivots: WingPivot[] = [];

  // Dedicated layer materials cloned from shared set so individual layer highlight works cleanly.
  const gearMat = materials.navySteel.clone();
  const beeBodyMat = materials.darkObsidianNavy.clone();
  const beeGoldMat = materials.satinGold.clone();
  const windowGlowMat = materials.emissiveAmber.clone();
  const ringHaloMat = materials.brightGold.clone();
  disposables.materials.push(gearMat, beeBodyMat, beeGoldMat, windowGlowMat, ringHaloMat);

  // Subtle decorative golden precision ring behind the gear for industrial luxury depth.
  const precisionRingGeo = new THREE.TorusGeometry(2.58, 0.022, 16, 96);
  const precisionRing = new THREE.Mesh(precisionRingGeo, ringHaloMat);
  precisionRing.position.z = -0.18;
  gearLayerGroup.add(precisionRing);
  disposables.geometries.push(precisionRingGeo);

  // Factory industrial foundation disc + architectural hex backing for Layer 3 (Exploded View).
  const baseHexGeo = new THREE.CylinderGeometry(2.25, 2.38, 0.14, 6);
  baseHexGeo.rotateX(Math.PI / 2);
  const baseHexMesh = new THREE.Mesh(baseHexGeo, materials.hexDark);
  baseHexMesh.position.z = -0.34;
  factoryBaseGroup.add(baseHexMesh);
  disposables.geometries.push(baseHexGeo);

  const baseRimGeo = new THREE.TorusGeometry(2.32, 0.016, 12, 6);
  baseRimGeo.rotateZ(Math.PI / 6);
  const baseRimMesh = new THREE.Mesh(baseRimGeo, ringHaloMat);
  baseRimMesh.position.z = -0.26;
  factoryBaseGroup.add(baseRimMesh);
  disposables.geometries.push(baseRimGeo);

  // Four illuminated factory windows positioned behind the SVG factory window cutouts.
  const windowSvgRects = [
    { x: 705.6, y: 852.4, w: 20.6, h: 12.6 },
    { x: 736.8, y: 852.4, w: 20.4, h: 12.6 },
    { x: 705.6, y: 874.7, w: 20.4, h: 12.0 },
    { x: 736.8, y: 874.7, w: 20.0, h: 11.9 },
  ];
  for (const rect of windowSvgRects) {
    const winGeo = new THREE.BoxGeometry(rect.w * SVG_SCALE, rect.h * SVG_SCALE, 0.14);
    const winMesh = new THREE.Mesh(winGeo, windowGlowMat);
    winMesh.position.set(
      (rect.x - EMBLEM_CENTER_X) * SVG_SCALE,
      (EMBLEM_CENTER_Y - rect.y) * SVG_SCALE,
      0.06
    );
    gearLayerGroup.add(winMesh);
    disposables.geometries.push(winGeo);
  }

  // Load and extrude the verified first-party Golden Bee SVG vector emblem.
  const loader = new SVGLoader();
  const svgData = await loader.loadAsync(svgUrl);

  for (const path of svgData.paths) {
    const node = path.userData?.node as Element | undefined;
    const groupId = resolveGroupId(node ?? null);

    // Skip the bottom wordmark inside the 3D emblem; HTML typography renders crisp trilingual titles.
    if (groupId === 'wordmark' || groupId === '') {
      continue;
    }

    const shapes = SVGLoader.createShapes(path);
    for (const rawShape of shapes) {
      if (groupId === 'gear-and-factory') {
        const shape = normalizeSvgShape(rawShape, EMBLEM_CENTER_X, EMBLEM_CENTER_Y, SVG_SCALE);
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: 0.24,
          bevelEnabled: true,
          bevelThickness: 0.035,
          bevelSize: 0.025,
          bevelSegments: 2,
          curveSegments: 8,
        });
        geo.translate(0, 0, -0.12);
        const mesh = new THREE.Mesh(geo, gearMat);
        gearLayerGroup.add(mesh);
        disposables.geometries.push(geo);
      } else if (groupId === 'bee-body') {
        const shape = normalizeSvgShape(rawShape, EMBLEM_CENTER_X, EMBLEM_CENTER_Y, SVG_SCALE);
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: 0.22,
          bevelEnabled: true,
          bevelThickness: 0.03,
          bevelSize: 0.02,
          bevelSegments: 2,
          curveSegments: 8,
        });
        geo.translate(0, 0, -0.06);
        const mesh = new THREE.Mesh(geo, beeBodyMat);
        beeLayerGroup.add(mesh);
        disposables.geometries.push(geo);
      } else if (groupId === 'bee-accents') {
        const centroid = computeShapeCentroidSvg(rawShape);
        const isLeftWing = centroid.x < 540;
        const isRightWing = centroid.x > 740;

        if (isLeftWing || isRightWing) {
          // Hinge each wing directly at the bee's thorax shoulder joint for realistic flutter.
          const side: 'left' | 'right' = isLeftWing ? 'left' : 'right';
          const tier: 'upper' | 'lower' = centroid.y < 450 ? 'upper' : 'lower';
          const pivotSvgX = side === 'left' ? THORAX_SVG_X - 74 : THORAX_SVG_X + 74;
          const pivotSvgY = tier === 'upper' ? THORAX_SVG_Y - 12 : THORAX_SVG_Y + 26;

          const localShape = normalizeSvgShape(rawShape, pivotSvgX, pivotSvgY, SVG_SCALE);
          const wingGeo = new THREE.ExtrudeGeometry(localShape, {
            depth: 0.11,
            bevelEnabled: true,
            bevelThickness: 0.022,
            bevelSize: 0.018,
            bevelSegments: 2,
            curveSegments: 8,
          });
          wingGeo.translate(0, 0, 0.01);

          const wingPivot = new THREE.Group();
          wingPivot.position.set(
            (pivotSvgX - EMBLEM_CENTER_X) * SVG_SCALE,
            (EMBLEM_CENTER_Y - pivotSvgY) * SVG_SCALE,
            0.05
          );
          const wingMesh = new THREE.Mesh(wingGeo, beeGoldMat);
          wingPivot.add(wingMesh);
          beeLayerGroup.add(wingPivot);
          wingPivots.push({ group: wingPivot, side, tier });
          disposables.geometries.push(wingGeo);
        } else {
          const shape = normalizeSvgShape(rawShape, EMBLEM_CENTER_X, EMBLEM_CENTER_Y, SVG_SCALE);
          const geo = new THREE.ExtrudeGeometry(shape, {
            depth: 0.25,
            bevelEnabled: true,
            bevelThickness: 0.032,
            bevelSize: 0.022,
            bevelSegments: 2,
            curveSegments: 8,
          });
          geo.translate(0, 0, -0.02);
          const mesh = new THREE.Mesh(geo, beeGoldMat);
          beeLayerGroup.add(mesh);
          disposables.geometries.push(geo);
        }
      }
    }
  }

  // Invisible interactive hitbox for direct click-to-pulse and drag-to-orbit on Hero emblem.
  const hitboxGeo = new THREE.SphereGeometry(2.75, 20, 20);
  const hitboxMat = new THREE.MeshBasicMaterial({
    visible: false,
  });
  const hitboxMesh = new THREE.Mesh(hitboxGeo, hitboxMat);
  hitboxMesh.userData = { kind: 'emblem' };
  rootGroup.add(hitboxMesh);
  disposables.geometries.push(hitboxGeo);
  disposables.materials.push(hitboxMat);

  let currentExplode = 0;
  let currentAboutProgress = 0;
  let smoothVelocity = 0;

  // Mass-staggered damped harmonic springs for physical secondary follow-through across the 3 layers:
  // lightweight Bee leads, medium Industrial Gear follows, grounded Factory Base settles last.
  let beeZ = 0;
  let beeZVel = 0;
  let gearZ = 0;
  let gearZVel = 0;
  let factoryZ = -0.22;
  let factoryZVel = 0;

  const stepSpring = (
    pos: number,
    vel: number,
    target: number,
    stiffness: number,
    damping: number,
    dt: number
  ): [number, number] => {
    const accel = (target - pos) * stiffness - vel * damping;
    const nextVel = vel + accel * dt;
    return [pos + nextVel * dt, nextVel];
  };

  const gaussian = (x: number, center: number, spread: number): number => {
    const delta = x - center;
    return Math.exp(-(delta * delta) / (2 * spread * spread));
  };

  return {
    rootGroup,
    hitboxMesh,
    update(
      elapsed: number,
      dt: number,
      explodeTarget: number,
      aboutProgressTarget: number,
      scrollVelocity: number,
      highlightedLayer: EmblemLayerId,
      reducedMotion: boolean,
      pulseBoost: number,
      dragYaw: number,
      dragPitch: number,
      pointerX: number,
      pointerY: number
    ): void {
      const damp = 1 - Math.exp(-5.4 * dt);
      const clampedExplode = Math.max(0, Math.min(1, explodeTarget));
      const clampedProgress = Math.max(0, Math.min(1, aboutProgressTarget));
      currentExplode += (clampedExplode - currentExplode) * damp;
      currentAboutProgress += (clampedProgress - currentAboutProgress) * damp;
      smoothVelocity += (scrollVelocity - smoothVelocity) * (1 - Math.exp(-8.5 * dt));

      const motionScale = reducedMotion ? 0.15 : 1.0;
      const depthBoost = 1 + Math.sin(currentAboutProgress * Math.PI) * 0.2 * motionScale;

      // Subtle aerodynamic velocity draft opens the layers slightly wider during brisk scroll glides.
      const velocitySpread = Math.abs(smoothVelocity) * 0.18 * currentExplode * motionScale;
      const targetBeeZ = currentExplode * 1.24 * depthBoost + velocitySpread;
      const targetGearZ = currentExplode * 0.08;
      const targetFactoryZ = -0.22 - currentExplode * 1.12 * depthBoost - velocitySpread * 0.6;

      if (reducedMotion) {
        beeZ = targetBeeZ;
        gearZ = targetGearZ;
        factoryZ = targetFactoryZ;
      } else {
        [beeZ, beeZVel] = stepSpring(beeZ, beeZVel, targetBeeZ, 42, 11.8, dt);
        [gearZ, gearZVel] = stepSpring(gearZ, gearZVel, targetGearZ, 24, 9.4, dt);
        [factoryZ, factoryZVel] = stepSpring(factoryZ, factoryZVel, targetFactoryZ, 15, 7.8, dt);
      }

      beeLayerGroup.position.z = beeZ;
      gearLayerGroup.position.z = gearZ;
      factoryBaseGroup.position.z = factoryZ;

      // Organic hovering float plus gentle vertical cushion against scroll momentum.
      emblemPivot.position.y =
        Math.sin(elapsed * 1.1) * 0.12 * motionScale -
        smoothVelocity * 0.14 * currentExplode * motionScale;

      // Pixel-scrubbed continuous orbital arc + aerodynamic banking into scroll velocity.
      const orbitYaw =
        currentExplode *
        (0.26 +
          Math.sin(currentAboutProgress * Math.PI * 1.15) * 0.34 * motionScale -
          currentAboutProgress * 0.16 * motionScale);
      const orbitPitch =
        currentExplode *
        (-0.07 -
          Math.sin(currentAboutProgress * Math.PI) * 0.13 * motionScale +
          currentAboutProgress * 0.15 * motionScale);
      const velocityPitch = smoothVelocity * 0.2 * motionScale;
      const velocityRoll = -smoothVelocity * 0.085 * currentExplode * motionScale;

      const targetYaw =
        orbitYaw +
        dragYaw +
        pointerX * 0.28 * motionScale +
        Math.sin(elapsed * 0.4) * 0.06 * motionScale;
      const targetPitch = orbitPitch + velocityPitch + dragPitch - pointerY * 0.18 * motionScale;

      emblemPivot.rotation.y += (targetYaw - emblemPivot.rotation.y) * damp;
      emblemPivot.rotation.x += (targetPitch - emblemPivot.rotation.x) * damp;
      emblemPivot.rotation.z += (velocityRoll - emblemPivot.rotation.z) * damp;

      // Precision outer golden ring glides naturally with scroll travel & inertia.
      precisionRing.rotation.z =
        elapsed * 0.18 * motionScale + currentAboutProgress * 0.95 * currentExplode * motionScale;
      baseRimMesh.rotation.z =
        Math.PI / 6 -
        elapsed * 0.08 * motionScale -
        currentAboutProgress * 0.68 * currentExplode * motionScale;

      // Smooth Gaussian emissive crossfade across the 3 sculptural layers as user scrolls through About.
      const beeScrollGlow = currentExplode * gaussian(currentAboutProgress, 0.34, 0.2);
      const gearScrollGlow = currentExplode * gaussian(currentAboutProgress, 0.66, 0.2);
      const factoryScrollGlow = currentExplode * gaussian(currentAboutProgress, 0.95, 0.22);

      // Organic wing flutter softly accelerates when catching the scroll air current.
      const velEnergy = Math.abs(smoothVelocity);
      const wingFreq = 5.4 + pulseBoost * 10.0 + beeScrollGlow * 2.0 + velEnergy * 4.2;
      const wingAmp =
        (0.095 + pulseBoost * 0.16 + beeScrollGlow * 0.028 + velEnergy * 0.045) * motionScale;
      for (const wp of wingPivots) {
        const phase = wp.tier === 'upper' ? 0 : 0.65;
        const flap = Math.sin(elapsed * wingFreq + phase) * wingAmp;
        wp.group.rotation.y = wp.side === 'left' ? flap : -flap;
        wp.group.rotation.z = (wp.side === 'left' ? 1 : -1) * flap * 0.25;
      }

      // Manual hover/pin on Beat 01 legal tiles overrides smoothly; otherwise follow continuous scroll light.
      const beeEmissiveTarget =
        highlightedLayer === 'bee'
          ? 0.78
          : 0.24 + beeScrollGlow * 0.4 + pulseBoost * 0.55;
      const gearEmissiveTarget =
        highlightedLayer === 'gear'
          ? 0.82
          : 0.3 + gearScrollGlow * 0.48 + pulseBoost * 0.28;
      const factoryEmissiveTarget =
        highlightedLayer === 'factory'
          ? 2.8
          : 1.7 +
            factoryScrollGlow * 1.15 +
            Math.sin(elapsed * 2.2) * 0.22 +
            pulseBoost * 1.25;

      beeGoldMat.emissiveIntensity += (beeEmissiveTarget - beeGoldMat.emissiveIntensity) * damp;
      gearMat.emissiveIntensity += (gearEmissiveTarget - gearMat.emissiveIntensity) * damp;
      windowGlowMat.emissiveIntensity +=
        (factoryEmissiveTarget - windowGlowMat.emissiveIntensity) * damp;
    },
    dispose(): void {
      for (const geo of disposables.geometries) {
        geo.dispose();
      }
      for (const mat of disposables.materials) {
        mat.dispose();
      }
    },
  };
}
