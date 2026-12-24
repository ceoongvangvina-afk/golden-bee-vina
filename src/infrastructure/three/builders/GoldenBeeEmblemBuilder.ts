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

  return {
    rootGroup,
    hitboxMesh,
    update(
      elapsed: number,
      dt: number,
      explodeTarget: number,
      highlightedLayer: EmblemLayerId,
      reducedMotion: boolean,
      pulseBoost: number,
      dragYaw: number,
      dragPitch: number,
      pointerX: number,
      pointerY: number
    ): void {
      const damp = 1 - Math.exp(-6.2 * dt);
      const clampedTarget = Math.max(0, Math.min(1, explodeTarget));
      currentExplode += (clampedTarget - currentExplode) * damp;

      // Continuous scroll-driven Z-axis layer separation & automatic 3/4 sculptural tilt.
      beeLayerGroup.position.z = currentExplode * 1.28;
      gearLayerGroup.position.z = currentExplode * 0.08;
      factoryBaseGroup.position.z = -0.22 - currentExplode * 1.15;

      const motionScale = reducedMotion ? 0.15 : 1.0;
      emblemPivot.position.y = Math.sin(elapsed * 1.1) * 0.12 * motionScale;

      const autoScrollTiltYaw = currentExplode * 0.42;
      const autoScrollTiltPitch = -currentExplode * 0.15;
      const targetYaw =
        autoScrollTiltYaw +
        dragYaw +
        pointerX * 0.28 * motionScale +
        Math.sin(elapsed * 0.4) * 0.06 * motionScale;
      const targetPitch = autoScrollTiltPitch + dragPitch - pointerY * 0.18 * motionScale;
      emblemPivot.rotation.y += (targetYaw - emblemPivot.rotation.y) * damp;
      emblemPivot.rotation.x += (targetPitch - emblemPivot.rotation.x) * damp;

      // Precision outer golden ring rotates continuously with mechanical poise.
      precisionRing.rotation.z = elapsed * 0.18 * motionScale;
      baseRimMesh.rotation.z = Math.PI / 6 - elapsed * 0.08 * motionScale;

      // Organic wing shimmer accelerated momentarily during Golden Pulse wave.
      const wingFreq = 5.4 + pulseBoost * 10.0;
      const wingAmp = (0.095 + pulseBoost * 0.16) * motionScale;
      for (const wp of wingPivots) {
        const phase = wp.tier === 'upper' ? 0 : 0.65;
        const flap = Math.sin(elapsed * wingFreq + phase) * wingAmp;
        wp.group.rotation.y = wp.side === 'left' ? flap : -flap;
        wp.group.rotation.z = (wp.side === 'left' ? 1 : -1) * flap * 0.25;
      }

      // Layer highlight response when hovering Chapter 2 identity cards.
      const beeEmissiveTarget =
        highlightedLayer === 'bee' ? 0.95 : 0.28 + pulseBoost * 0.65;
      const gearEmissiveTarget =
        highlightedLayer === 'gear' ? 0.9 : 0.35 + pulseBoost * 0.3;
      const factoryEmissiveTarget =
        highlightedLayer === 'factory' ? 3.2 : 1.85 + Math.sin(elapsed * 2.2) * 0.25 + pulseBoost * 1.4;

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
