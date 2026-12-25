import * as THREE from 'three';
import type { GoldenBeeMaterialSet } from '../materials/goldenBeeMaterials';

interface HexCellMeta {
  readonly x: number;
  readonly y: number;
  readonly distFromCenter: number;
  readonly phase: number;
  currentLift: number;
}

export interface HoneycombFieldController {
  readonly group: THREE.Group;
  triggerPulse(): void;
  update(
    elapsed: number,
    dt: number,
    pointerWorldX: number,
    pointerWorldY: number,
    scrollVelocity: number,
    reducedMotion: boolean
  ): void;
  dispose(): void;
}

export function createHoneycombField(
  materials: GoldenBeeMaterialSet
): HoneycombFieldController {
  const group = new THREE.Group();
  group.name = 'honeycomb-field';
  group.position.set(0, 0, -4.2);

  const hexRadius = 0.62;
  const cols = 17;
  const rows = 11;
  const maxRadius = 11.5;
  const dx = hexRadius * 1.62;
  const dy = hexRadius * Math.sqrt(3) * 1.07;

  const cells: HexCellMeta[] = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const x = (c - (cols - 1) / 2) * dx;
      const y = (r - (rows - 1) / 2) * dy + (c % 2 === 0 ? 0 : dy * 0.5);
      const dist = Math.hypot(x, y);
      if (dist > maxRadius) {
        continue;
      }
      cells.push({
        x,
        y,
        distFromCenter: dist,
        phase: (c * 0.41 + r * 0.63) % (Math.PI * 2),
        currentLift: 0,
      });
    }
  }

  const prismGeo = new THREE.CylinderGeometry(hexRadius * 0.92, hexRadius * 0.96, 0.55, 6);
  prismGeo.rotateX(Math.PI / 2);

  const rimGeo = new THREE.RingGeometry(hexRadius * 0.84, hexRadius * 0.91, 6);

  const prismInstanced = new THREE.InstancedMesh(prismGeo, materials.hexDark, cells.length);
  const rimInstanced = new THREE.InstancedMesh(rimGeo, materials.hexGoldCap, cells.length);
  prismInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  rimInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  group.add(prismInstanced);
  group.add(rimInstanced);

  // Floating golden pollen spark field spanning vertically down the stage.
  const particleCount = 280;
  const positions = new Float32Array(particleCount * 3);
  const seeds = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 24;
    positions[i * 3 + 1] = 8 - Math.random() * 48;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1.5;
    seeds[i] = Math.random() * Math.PI * 2;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const particleMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#f5c75d') },
      uMotionScale: { value: 1.0 },
    },
    vertexShader: `
      attribute float aSeed;
      uniform float uTime;
      uniform float uMotionScale;
      varying float vAlpha;
      void main() {
        vec3 pos = position;
        pos.y += sin(uTime * 0.45 + aSeed) * 0.35 * uMotionScale;
        pos.x += cos(uTime * 0.3 + aSeed * 1.4) * 0.25 * uMotionScale;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = clamp(24.0 / -mvPosition.z, 2.0, 7.5);
        vAlpha = 0.25 + 0.55 * (0.5 + 0.5 * sin(uTime * 1.4 + aSeed * 3.0));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        float glow = smoothstep(0.5, 0.05, dist);
        gl_FragColor = vec4(uColor, glow * vAlpha);
      }
    `,
  });

  const particles = new THREE.Points(particleGeo, particleMat);
  group.add(particles);

  const dummy = new THREE.Object3D();
  const baseGoldColor = new THREE.Color('#4a3a19');
  const hotGoldColor = new THREE.Color('#f5c75d');
  const workingColor = new THREE.Color();

  let pulseAge = 99;

  return {
    group,
    triggerPulse(): void {
      pulseAge = 0;
    },
    update(
      elapsed: number,
      dt: number,
      pointerWorldX: number,
      pointerWorldY: number,
      scrollVelocity: number,
      reducedMotion: boolean
    ): void {
      pulseAge += dt;
      const motionScale = reducedMotion ? 0.2 : 1.0;
      particleMat.uniforms.uTime.value = elapsed;
      particleMat.uniforms.uMotionScale.value = motionScale;

      const damp = 1 - Math.exp(-6.5 * dt);
      const pulseFrontRadius = pulseAge * 7.5;
      const velocityWaveAmp = Math.min(0.45, Math.abs(scrollVelocity) * 0.5) * motionScale;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        const ambientWave = Math.sin(elapsed * 0.9 + cell.phase) * 0.12 * motionScale;
        const scrollDraftWave =
          Math.sin(cell.y * 0.65 - elapsed * 2.6 + cell.x * 0.25) * velocityWaveAmp;

        const ptrDist = Math.hypot(cell.x - pointerWorldX, cell.y - pointerWorldY);
        const pointerLift = Math.max(0, 1 - ptrDist / 3.4) * 0.95 * motionScale;

        let pulseLift = 0;
        if (pulseAge < 2.6) {
          const ringDelta = Math.abs(cell.distFromCenter - pulseFrontRadius);
          if (ringDelta < 1.8) {
            const attenuation = Math.max(0, 1 - pulseAge / 2.6);
            pulseLift = (1 - ringDelta / 1.8) * 1.45 * attenuation * motionScale;
          }
        }

        const targetLift = ambientWave + scrollDraftWave + pointerLift + pulseLift;
        cell.currentLift += (targetLift - cell.currentLift) * damp;

        dummy.position.set(cell.x, cell.y, cell.currentLift);
        dummy.rotation.set(0, 0, Math.PI / 6);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        prismInstanced.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cell.x, cell.y, cell.currentLift + 0.29);
        dummy.updateMatrix();
        rimInstanced.setMatrixAt(i, dummy.matrix);

        const glowRatio = Math.min(1, Math.max(0, (cell.currentLift + 0.05) / 1.15));
        workingColor.copy(baseGoldColor).lerp(hotGoldColor, glowRatio);
        rimInstanced.setColorAt(i, workingColor);
      }

      prismInstanced.instanceMatrix.needsUpdate = true;
      rimInstanced.instanceMatrix.needsUpdate = true;
      if (rimInstanced.instanceColor) {
        rimInstanced.instanceColor.needsUpdate = true;
      }
    },
    dispose(): void {
      prismGeo.dispose();
      rimGeo.dispose();
      particleGeo.dispose();
      particleMat.dispose();
    },
  };
}
