"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { rand } from "@/lib/arrangement";

const vertex = /* glsl */ `
  attribute float aSize;
  attribute float aSpeed;
  attribute float aPhase;
  uniform float uTime;
  uniform float uHeight;
  uniform float uScale;
  varying float vFade;
  void main() {
    vec3 p = position;
    float h = uHeight;
    p.y = mod(p.y - uTime * aSpeed + h * 0.5, h) - h * 0.5;
    p.x += sin(uTime * 0.35 + aPhase) * 0.12 + sin(uTime * 0.11 + aPhase * 2.0) * 0.08;
    p.z += cos(uTime * 0.23 + aPhase) * 0.05;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uScale / -mv.z;
    vFade = smoothstep(h * 0.5, h * 0.32, abs(p.y));
  }
`;

const fragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d);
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
    for (let i = 0; i < count; i++) {
      const front = rand(i, 1) < 0.08;
      let x = (rand(i, 2) - 0.5) * 6;
      const z = front ? 0.35 + rand(i, 3) * 0.4 : -0.7 - rand(i, 3) * 4.5;
      if (front && Math.abs(x) < 0.75) x = Math.sign(x || 1) * (0.75 + rand(i, 4) * 0.8);
      pos.set([x, (rand(i, 5) - 0.5) * 4, z], i * 3);
      const far = z < -2.5;
      sizes[i] = (front ? 7 : far ? 5 : 6) * (0.6 + rand(i, 6) * 0.7);
      speeds[i] = 0.07 + rand(i, 7) * 0.09;
      phases[i] = rand(i, 8) * 6.28;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    g.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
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
