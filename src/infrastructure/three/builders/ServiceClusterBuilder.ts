import * as THREE from 'three';
import { getActiveServiceModules } from '@/domain/data/company.data';
import type { ServiceModuleId } from '@/domain/types/company.types';
import type { GoldenBeeMaterialSet } from '../materials/goldenBeeMaterials';

interface ModuleNodeRuntime {
  readonly id: ServiceModuleId;
  readonly group: THREE.Group;
  readonly ringMesh: THREE.Mesh;
  readonly coreSculpture: THREE.Group;
  readonly hitbox: THREE.Mesh;
  readonly rimMaterial: THREE.MeshStandardMaterial;
  readonly basePosition: THREE.Vector3;
  readonly orbitAngle: number;
}

export interface ServiceClusterController {
  readonly group: THREE.Group;
  readonly hitboxes: readonly THREE.Mesh[];
  getModuleWorldPosition(moduleId: ServiceModuleId): THREE.Vector3 | null;
  update(
    elapsed: number,
    dt: number,
    serviceProgress: number,
    hoveredModuleId: ServiceModuleId | null,
    reducedMotion: boolean
  ): void;
  dispose(): void;
}

export const SERVICES_ZONE_Y = -11.5;

function createProceduralGearRing(
  outerRadius: number,
  innerRadius: number,
  teeth: number,
  depth: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.68;
    const a4 = a0 + step * 0.78;

    const rBase = outerRadius * 0.86;
    const rTip = outerRadius;

    if (i === 0) {
      shape.moveTo(Math.cos(a0) * rBase, Math.sin(a0) * rBase);
    } else {
      shape.lineTo(Math.cos(a0) * rBase, Math.sin(a0) * rBase);
    }
    shape.lineTo(Math.cos(a1) * rBase, Math.sin(a1) * rBase);
    shape.lineTo(Math.cos(a2) * rTip, Math.sin(a2) * rTip);
    shape.lineTo(Math.cos(a3) * rTip, Math.sin(a3) * rTip);
    shape.lineTo(Math.cos(a4) * rBase, Math.sin(a4) * rBase);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function buildModuleSculpture(
  moduleId: ServiceModuleId,
  goldMat: THREE.MeshStandardMaterial,
  navyMat: THREE.MeshStandardMaterial,
  geometries: THREE.BufferGeometry[]
): THREE.Group {
  const sculpture = new THREE.Group();

  if (moduleId === 'industrial-workforce') {
    // Stylized industrial plant towers + precision beam.
    const baseGeo = new THREE.BoxGeometry(0.68, 0.34, 0.42);
    const towerGeo = new THREE.CylinderGeometry(0.09, 0.12, 0.68, 12);
    const roofGeo = new THREE.ConeGeometry(0.24, 0.24, 4);
    geometries.push(baseGeo, towerGeo, roofGeo);

    const base = new THREE.Mesh(baseGeo, navyMat);
    base.position.set(0, 0.22, 0);
    const tower1 = new THREE.Mesh(towerGeo, goldMat);
    tower1.position.set(-0.22, 0.56, 0);
    const tower2 = new THREE.Mesh(towerGeo, goldMat);
    tower2.position.set(0.02, 0.46, 0);
    tower2.scale.y = 0.78;
    const roof = new THREE.Mesh(roofGeo, goldMat);
    roof.position.set(0.22, 0.48, 0);
    roof.rotation.y = Math.PI / 4;
    sculpture.add(base, tower1, tower2, roof);
  } else if (moduleId === 'corporate-management') {
    // Tiered executive architecture prisms.
    const specs = [
      { x: -0.24, h: 0.44, w: 0.18, mat: navyMat },
      { x: 0, h: 0.78, w: 0.22, mat: goldMat },
      { x: 0.24, h: 0.58, w: 0.18, mat: navyMat },
    ];
    for (const s of specs) {
      const geo = new THREE.BoxGeometry(s.w, s.h, s.w);
      geometries.push(geo);
      const bar = new THREE.Mesh(geo, s.mat);
      bar.position.set(s.x, s.h / 2 + 0.08, 0);
      sculpture.add(bar);
    }
  } else if (moduleId === 'candidate-matching') {
    // Floating faceted diamond beacon encircled by alignment halo.
    const gemGeo = new THREE.OctahedronGeometry(0.32, 0);
    const haloGeo = new THREE.TorusGeometry(0.46, 0.032, 12, 48);
    geometries.push(gemGeo, haloGeo);

    const gem = new THREE.Mesh(gemGeo, goldMat);
    gem.position.y = 0.48;
    const halo = new THREE.Mesh(haloGeo, navyMat);
    halo.position.y = 0.48;
    halo.rotation.x = Math.PI / 3;
    sculpture.add(gem, halo);
  } else {
    // Interlocking twin rings symbolizing seamless HR employer coordination.
    const ringGeo = new THREE.TorusGeometry(0.28, 0.055, 14, 48);
    geometries.push(ringGeo);

    const r1 = new THREE.Mesh(ringGeo, goldMat);
    r1.position.set(-0.15, 0.45, 0);
    r1.rotation.y = Math.PI / 5;
    const r2 = new THREE.Mesh(ringGeo, navyMat);
    r2.position.set(0.15, 0.45, 0);
    r2.rotation.x = Math.PI / 2.2;
    r2.rotation.y = -Math.PI / 5;
    sculpture.add(r1, r2);
  }

  return sculpture;
}

export function createServiceCluster(
  materials: GoldenBeeMaterialSet
): ServiceClusterController {
  const group = new THREE.Group();
  group.name = 'vsic-7810-service-cluster';
  group.position.set(0, SERVICES_ZONE_Y, 0);

  const geometries: THREE.BufferGeometry[] = [];
  const extraMaterials: THREE.Material[] = [];

  // Central VSIC 7810 Core Hub linking all active placement modules (OCP extensible).
  const coreHexGeo = new THREE.CylinderGeometry(0.88, 1.0, 0.34, 6);
  const coreRingGeo = new THREE.TorusGeometry(1.06, 0.035, 14, 6);
  coreRingGeo.rotateX(Math.PI / 2);
  const coreSpireGeo = new THREE.OctahedronGeometry(0.36, 0);
  geometries.push(coreHexGeo, coreRingGeo, coreSpireGeo);

  const coreHex = new THREE.Mesh(coreHexGeo, materials.navySteel);
  const coreRing = new THREE.Mesh(coreRingGeo, materials.brightGold);
  coreRing.position.y = 0.18;
  const coreSpire = new THREE.Mesh(coreSpireGeo, materials.emissiveAmber);
  coreSpire.position.y = 0.72;
  group.add(coreHex, coreRing, coreSpire);

  const modules = getActiveServiceModules();
  const nodes: ModuleNodeRuntime[] = [];
  const hitboxes: THREE.Mesh[] = [];

  // Shared hex base and gear ring geometries across all service nodes.
  const nodeBaseGeo = new THREE.CylinderGeometry(0.95, 1.05, 0.28, 6);
  const nodeGearGeo = createProceduralGearRing(1.26, 1.02, 12, 0.12);
  nodeGearGeo.rotateX(Math.PI / 2);
  const hitboxGeo = new THREE.SphereGeometry(1.42, 16, 16);
  geometries.push(nodeBaseGeo, nodeGearGeo, hitboxGeo);

  const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
  extraMaterials.push(hitboxMat);

  // Symmetrical circular turntable orbit so each active service sculpture glides cleanly front-center.
  const orbitRadius = 2.65;

  modules.forEach((mod, index) => {
    const angle = (index / modules.length) * Math.PI * 2 + Math.PI / 4;
    const pos = new THREE.Vector3(
      Math.cos(angle) * orbitRadius,
      Math.sin(angle * 2) * 0.18,
      Math.sin(angle) * orbitRadius
    );

    const nodeGroup = new THREE.Group();
    nodeGroup.position.copy(pos);

    const rimMaterial = materials.satinGold.clone();
    extraMaterials.push(rimMaterial);

    const hexBase = new THREE.Mesh(nodeBaseGeo, materials.glassNode);
    const gearRing = new THREE.Mesh(nodeGearGeo, rimMaterial);
    gearRing.position.y = 0.02;

    const sculpture = buildModuleSculpture(
      mod.id,
      rimMaterial,
      materials.navySteel,
      geometries
    );

    const hitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
    hitbox.position.y = 0.35;
    hitbox.userData = {
      kind: 'service-module',
      moduleId: mod.id,
    };

    nodeGroup.add(hexBase, gearRing, sculpture, hitbox);
    group.add(nodeGroup);

    // Golden energy conduit connecting the core hub to each module.
    const conduitCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.15, 0),
      new THREE.Vector3(pos.x * 0.5, -0.35, pos.z * 0.5),
      new THREE.Vector3(pos.x, pos.y + 0.05, pos.z)
    );
    const conduitGeo = new THREE.TubeGeometry(conduitCurve, 24, 0.025, 8, false);
    geometries.push(conduitGeo);
    const conduitMesh = new THREE.Mesh(conduitGeo, materials.conduitBeam);
    group.add(conduitMesh);

    nodes.push({
      id: mod.id,
      group: nodeGroup,
      ringMesh: gearRing,
      coreSculpture: sculpture,
      hitbox,
      rimMaterial,
      basePosition: pos.clone(),
      orbitAngle: angle,
    });
    hitboxes.push(hitbox);
  });

  let currentTurntableYaw = -Math.PI / 4;
  const gaussian = (x: number, center: number, spread: number): number => {
    const d = x - center;
    return Math.exp(-(d * d) / (2 * spread * spread));
  };

  return {
    group,
    hitboxes,
    getModuleWorldPosition(moduleId: ServiceModuleId): THREE.Vector3 | null {
      const target = nodes.find((n) => n.id === moduleId);
      if (!target) {
        return null;
      }
      const worldPos = new THREE.Vector3();
      target.group.getWorldPosition(worldPos);
      return worldPos;
    },
    update(
      elapsed: number,
      dt: number,
      serviceProgress: number,
      hoveredModuleId: ServiceModuleId | null,
      reducedMotion: boolean
    ): void {
      const motionScale = reducedMotion ? 0.2 : 1.0;
      const damp = 1 - Math.exp(-5.8 * dt);
      const clampedProgress = Math.max(0, Math.min(1, serviceProgress));
      const maxIndex = Math.max(1, nodes.length - 1);
      const continuousIndex = clampedProgress * maxIndex;

      // Rotate the entire 4-node cluster like a precision watch turntable so the active sculpture
      // glides front-and-center (+Z) smoothly with horizontal scroll progress.
      const targetYaw = continuousIndex * (Math.PI / 2) - Math.PI / 4;
      currentTurntableYaw += (targetYaw - currentTurntableYaw) * damp;
      group.rotation.y = currentTurntableYaw;

      coreSpire.rotation.y = elapsed * 0.7 * motionScale;
      coreSpire.position.y = 0.74 + Math.sin(elapsed * 2.0) * 0.09 * motionScale;
      coreRing.rotation.y = -elapsed * 0.22 * motionScale;

      nodes.forEach((node, idx) => {
        const proximityFocus = gaussian(continuousIndex, idx, 0.56);
        const isHovered = hoveredModuleId === node.id;
        const activeBoost = Math.max(proximityFocus, isHovered ? 0.72 : 0);

        const targetY =
          node.basePosition.y +
          Math.sin(elapsed * 1.4 + node.orbitAngle) * 0.09 * motionScale +
          activeBoost * 0.52;
        node.group.position.y += (targetY - node.group.position.y) * damp;

        const targetScale = 0.94 + activeBoost * 0.24;
        const nextScale = node.group.scale.x + (targetScale - node.group.scale.x) * damp;
        node.group.scale.setScalar(nextScale);

        const spinSpeed = (0.28 + activeBoost * 0.9) * motionScale;
        node.ringMesh.rotation.y += spinSpeed * dt;
        node.coreSculpture.rotation.y += (0.35 + activeBoost * 0.55) * motionScale * dt;

        const targetEmissive = 0.22 + activeBoost * 0.88;
        node.rimMaterial.emissiveIntensity +=
          (targetEmissive - node.rimMaterial.emissiveIntensity) * damp;
      });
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
