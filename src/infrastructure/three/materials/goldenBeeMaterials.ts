import * as THREE from 'three';

export interface GoldenBeeMaterialSet {
  readonly navySteel: THREE.MeshStandardMaterial;
  readonly darkObsidianNavy: THREE.MeshStandardMaterial;
  readonly satinGold: THREE.MeshStandardMaterial;
  readonly brightGold: THREE.MeshStandardMaterial;
  readonly emissiveAmber: THREE.MeshStandardMaterial;
  readonly hexDark: THREE.MeshStandardMaterial;
  readonly hexGoldCap: THREE.MeshStandardMaterial;
  readonly glassNode: THREE.MeshPhysicalMaterial;
  readonly conduitBeam: THREE.MeshBasicMaterial;
  dispose(): void;
}

export function createGoldenBeeMaterials(): GoldenBeeMaterialSet {
  const navySteel = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#182e52'),
    metalness: 0.84,
    roughness: 0.28,
    emissive: new THREE.Color('#0c1b33'),
    emissiveIntensity: 0.35,
  });

  const darkObsidianNavy = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#10203a'),
    metalness: 0.8,
    roughness: 0.24,
    emissive: new THREE.Color('#091324'),
    emissiveIntensity: 0.25,
  });

  const satinGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dea635'),
    metalness: 0.9,
    roughness: 0.22,
    emissive: new THREE.Color('#8a5a0c'),
    emissiveIntensity: 0.28,
  });

  const brightGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f5c75d'),
    metalness: 0.94,
    roughness: 0.16,
    emissive: new THREE.Color('#dea635'),
    emissiveIntensity: 0.45,
  });

  const emissiveAmber = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffe08c'),
    metalness: 0.2,
    roughness: 0.2,
    emissive: new THREE.Color('#f5c75d'),
    emissiveIntensity: 1.85,
  });

  const hexDark = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0d1b31'),
    metalness: 0.72,
    roughness: 0.38,
    emissive: new THREE.Color('#081224'),
    emissiveIntensity: 0.2,
  });

  const hexGoldCap = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dea635'),
    metalness: 0.88,
    roughness: 0.26,
    emissive: new THREE.Color('#dea635'),
    emissiveIntensity: 0.18,
  });

  const glassNode = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#13233e'),
    metalness: 0.35,
    roughness: 0.14,
    clearcoat: 0.85,
    clearcoatRoughness: 0.15,
    emissive: new THREE.Color('#1b335c'),
    emissiveIntensity: 0.3,
  });

  const conduitBeam = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#dea635'),
    transparent: true,
    opacity: 0.38,
  });

  const allMaterials: readonly THREE.Material[] = [
    navySteel,
    darkObsidianNavy,
    satinGold,
    brightGold,
    emissiveAmber,
    hexDark,
    hexGoldCap,
    glassNode,
    conduitBeam,
  ];

  return {
    navySteel,
    darkObsidianNavy,
    satinGold,
    brightGold,
    emissiveAmber,
    hexDark,
    hexGoldCap,
    glassNode,
    conduitBeam,
    dispose(): void {
      for (const mat of allMaterials) {
        mat.dispose();
      }
    },
  };
}
