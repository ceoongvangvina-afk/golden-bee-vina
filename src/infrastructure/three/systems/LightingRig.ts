import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface LightingRigController {
  readonly group: THREE.Group;
  updatePointerLight(ndcX: number, ndcY: number, cameraY: number, dt: number): void;
  dispose(): void;
}

export function createLightingRig(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene
): LightingRigController {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(envScene, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.85;
  envScene.dispose();
  pmremGenerator.dispose();

  const group = new THREE.Group();

  const ambient = new THREE.AmbientLight('#8fb3e8', 0.45);
  group.add(ambient);

  const keyGoldLight = new THREE.DirectionalLight('#ffd882', 2.4);
  keyGoldLight.position.set(6, 7, 8);
  group.add(keyGoldLight);

  const coolRimLight = new THREE.DirectionalLight('#4a7fd4', 1.75);
  coolRimLight.position.set(-7, 4, -5);
  group.add(coolRimLight);

  const underWarmFill = new THREE.DirectionalLight('#c98d24', 0.85);
  underWarmFill.position.set(0, -8, 4);
  group.add(underWarmFill);

  // Interactive cursor-following specular spotlight that glides over metallic bevels.
  const cursorGoldLight = new THREE.PointLight('#f5c75d', 16, 18, 1.6);
  cursorGoldLight.position.set(2, 1.5, 4.5);
  group.add(cursorGoldLight);

  // Local accent lights along the vertical scroll zones.
  const servicesZoneLight = new THREE.PointLight('#dea635', 14, 24, 1.4);
  servicesZoneLight.position.set(0, -10.5, 6);
  group.add(servicesZoneLight);

  const processZoneLight = new THREE.PointLight('#f5c75d', 14, 22, 1.4);
  processZoneLight.position.set(-2, -21.5, 6);
  group.add(processZoneLight);

  const contactZoneLight = new THREE.PointLight('#dea635', 16, 24, 1.4);
  contactZoneLight.position.set(0, -31.5, 5);
  group.add(contactZoneLight);

  scene.add(group);

  const targetPos = new THREE.Vector3(2, 1.5, 4.5);

  return {
    group,
    updatePointerLight(ndcX: number, ndcY: number, cameraY: number, dt: number): void {
      targetPos.set(ndcX * 5.2, cameraY + ndcY * 3.2 + 0.5, 4.8);
      const damp = 1 - Math.exp(-6 * dt);
      cursorGoldLight.position.lerp(targetPos, damp);
    },
    dispose(): void {
      envTarget.dispose();
      scene.environment = null;
      scene.remove(group);
    },
  };
}
