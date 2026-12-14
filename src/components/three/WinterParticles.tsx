"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { rand } from "@/lib/arrangement";

const vertex = /* glsl */ `
  attribute float aSize;
  attribute float aSpeed;
  attribute float aPhase;
  attribute float aBlur;
  uniform float uTime;
  uniform float uHeight;
  uniform float uScale;
  varying float vFade;
  varying float vBlur;
  void main() {
    vBlur = aBlur;
    vec3 p = position;
    float h = uHeight;
    p.y = mod(p.y - uTime * aSpeed + h * 0.5, h) - h * 0.5;
    p.x += sin(uTime * 0.35 + aPhase) * 0.12 + sin(uTime * 0.11 + aPhase * 2.0) * 0.08;
    p.z += cos(uTime * 0.23 + aPhase) * 0.05;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    // out-of-focus flakes are drawn larger and softer, as a lens would
    gl_PointSize = aSize * (1.0 + aBlur * 1.6) * uScale / -mv.z;
    vFade = smoothstep(h * 0.5, h * 0.32, abs(p.y));
  }
`;

const fragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  varying float vFade;
  varying float vBlur;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, mix(0.3, 0.0, vBlur), d) * mix(1.0, 0.38, vBlur);
    gl_FragColor = vec4(uColor, a * uOpacity * vFade);
  }
`;

interface Props {
  active: boolean;
  count: number;
  reducedMotion: boolean;
}

/**
 * Slow, sparse snow held in camera space so it always falls behind the bouquet,
 * with a few flakes at the sides for depth. One draw call.
 */
export function WinterParticles({ active, count, reducedMotion }: Props) {
  const group = useRef<THREE.Group>(null);
  const { camera, size, viewport } = useThree();

  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const blur = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Most snow falls between the bouquet and the set behind it; a few flakes pass close to the lens, at the sides.
      const front = rand(i, 1) < 0.07;
      let x = (rand(i, 2) - 0.5) * 5;
      const z = front ? 0.45 + rand(i, 3) * 0.5 : -0.35 - Math.pow(rand(i, 3), 0.8) * 1.9;
      if (front && Math.abs(x) < 0.8) x = Math.sign(x || 1) * (0.8 + rand(i, 4) * 0.8);
      pos.set([x, (rand(i, 5) - 0.5) * 4, z], i * 3);
      const depth = Math.min(1, Math.abs(z) / 1.6);
      blur[i] = front ? 1 : depth;
      sizes[i] = (front ? 9 : 4.5) * (0.45 + Math.pow(rand(i, 6), 2) * 1.3);
      // nearer flakes cross the frame faster (parallax)
      speeds[i] = (0.05 + rand(i, 7) * 0.07) * (front ? 1.8 : 1.15 - depth * 0.45);
      phases[i] = rand(i, 8) * 6.28;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    g.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    g.setAttribute("aBlur", new THREE.BufferAttribute(blur, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);
    return g;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uHeight: { value: 4 },
          uScale: { value: 1 },
          uOpacity: { value: 0 },
          uColor: { value: new THREE.Color("#ffffff") },
        },
      }),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state, dt) => {
    const u = material.uniforms;
    if (!reducedMotion) u.uTime.value += Math.min(dt, 0.05);
    u.uScale.value = (size.height / 900) * 6.5 * viewport.dpr;
    u.uOpacity.value += ((active ? 0.85 : 0) - u.uOpacity.value) * (1 - Math.exp(-dt * 1.5));
    if (group.current) {
      group.current.visible = u.uOpacity.value > 0.01;
      group.current.quaternion.copy(camera.quaternion);
    }
    void state;
  });

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} renderOrder={-1} />
    </group>
  );
}
