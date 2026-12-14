"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { themes, type ThemeId } from "@/lib/themes";

const vertex = /* glsl */ `
  attribute float aWall;
  varying vec3 vPos;
  varying float vWall;
  void main() {
    vPos = position;
    vWall = aWall;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uFloor;
  uniform vec3 uWall;
  uniform vec3 uGlow;
  uniform vec3 uBokehColor;
  uniform float uGlowStrength;
  uniform float uFolds;
  uniform float uWindow;
  uniform float uBokeh;
  uniform float uTime;
  uniform float uFloorY;
  varying vec3 vPos;
  varying float vWall;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  void main() {
    float y = vPos.y - uFloorY;
    vec3 col = mix(uFloor, uWall, vWall);

    // A pool of light behind and under the bouquet.
    vec2 pw = vec2(vPos.x * 0.75, y - 0.75);
    float pool = mix(exp(-(vPos.x * vPos.x + vPos.z * vPos.z) * 1.3), exp(-dot(pw, pw) * 0.9), vWall);
    col = mix(col, uGlow, pool * uGlowStrength);

    // Falloff to the sides and up the wall, like a lit set in a dark studio.
    col *= 1.0 - 0.2 * smoothstep(1.4, 4.5, abs(vPos.x)) - 0.16 * vWall * smoothstep(1.2, 3.8, y);

    // Silk: soft vertical folds hanging on the wall.
    float fx = vPos.x * 5.2 + sin(y * 1.6 + vPos.x * 0.9) * 1.3 + sin(vPos.x * 1.7) * 0.8;
    float fold = pow(sin(fx) * 0.5 + 0.5, 2.2);
    col *= 1.0 + (fold - 0.33) * 0.17 * vWall * uFolds;

    // Window light: a skewed four-pane window thrown on the wall and onto the floor.
    vec2 w = vec2(vPos.x + 0.42 * y + 0.55, y - 0.35);
    vec2 cell = w / vec2(0.52, 0.66);
    vec2 f = fract(cell);
    vec2 id = floor(cell);
    float inside = step(-2.0, id.x) * step(id.x, 0.0) * step(0.0, id.y) * step(id.y, 1.0);
    float soft = 0.1;
    float pane = smoothstep(0.03, 0.03 + soft, f.x) * smoothstep(0.03, 0.03 + soft, 1.0 - f.x) * smoothstep(0.03, 0.03 + soft, f.y) * smoothstep(0.03, 0.03 + soft, 1.0 - f.y);
    vec2 fw = vec2(vPos.x * 0.9 + vPos.z * 0.55 + 0.9, vPos.z + 0.4);
    float floorPatch = smoothstep(0.7, 0.2, abs(fw.x)) * smoothstep(0.75, 0.25, abs(fw.y)) * (1.0 - vWall);
    col += uWindow * (inside * pane * vWall + floorPatch * 0.6) * 0.14 * vec3(1.0, 0.96, 0.88);

    // Out-of-focus lights far behind (bokeh), only on the wall.
    vec2 bp = vec2(vPos.x, y) * 2.0;
    vec2 bi = floor(bp);
    vec2 bf = fract(bp);
    float r = hash(bi);
    vec2 c = vec2(hash(bi + 3.1), hash(bi + 7.7)) * 0.6 + 0.2;
    float rad = 0.1 + 0.22 * hash(bi + 1.3);
    float disc = smoothstep(rad, rad * 0.55, length(bf - c)) * step(0.58, r);
    float twinkle = 0.7 + 0.3 * sin(uTime * 0.5 + r * 30.0);
    col += uBokehColor * disc * twinkle * 0.2 * uBokeh * vWall * smoothstep(0.4, 1.2, y);

    // Fine grain so the gradients never band.
    col += (hash(gl_FragCoord.xy + fract(uTime * 0.37)) - 0.5) * 0.01;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

/** A photographer's sweep: floor curving up into a back wall. x across; aWall 0 on the floor, 1 on the wall. */
function sweepGeometry(floorY: number) {
  const pts: [number, number][] = []; // [y, z]
  const R = 0.9;
  const zCurve = -1.5;
  for (let i = 0; i <= 12; i++) pts.push([floorY, 3 - ((3 - zCurve) * i) / 12]);
  for (let i = 1; i <= 16; i++) {
    const a = (i / 16) * (Math.PI / 2);
    pts.push([floorY + R - Math.cos(a) * R, zCurve - Math.sin(a) * R]);
  }
  for (let i = 1; i <= 10; i++) pts.push([floorY + R + (5 * i) / 10, zCurve - R]);
  const cols = 24;
  const pos: number[] = [];
  const wall: number[] = [];
  const idx: number[] = [];
  pts.forEach(([y, z], j) => {
    const t = j <= 12 ? 0 : Math.min(1, (j - 12) / 16);
    for (let i = 0; i <= cols; i++) {
      pos.push(-6 + (12 * i) / cols, y, z);
      wall.push(t * t * (3 - 2 * t));
    }
  });
  for (let j = 0; j < pts.length - 1; j++)
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i;
      const b = a + cols + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aWall", new THREE.Float32BufferAttribute(wall, 1));
  g.setIndex(idx);
  return g;
}

/**
 * The set behind the bouquet for each atmosphere: silk folds for Blush, warm bokeh for Midnight,
 * window light for Daylight, a frosted window and soft lights for Winter. It turns with the camera,
 * so the bouquet always stands in front of it. One draw call.
 */
export function Backdrop({ theme, floorY }: { theme: ThemeId; floorY: number }) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => sweepGeometry(floorY - 0.002), [floorY]);
  const material = useMemo(() => {
    const s = themes[theme].set;
    return new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      toneMapped: false,
      fog: false,
      side: THREE.DoubleSide,
      uniforms: {
        uFloor: { value: new THREE.Color(s.floor) },
        uWall: { value: new THREE.Color(s.wall) },
        uGlow: { value: new THREE.Color(s.glow) },
        uBokehColor: { value: new THREE.Color(s.bokehColor) },
        uGlowStrength: { value: s.glowStrength },
        uFolds: { value: s.folds },
        uWindow: { value: s.window },
        uBokeh: { value: s.bokeh },
        uTime: { value: 0 },
        uFloorY: { value: floorY },
      },
    });
    // created once; the frame loop eases it to the current theme
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame((state, dt) => {
    const s = themes[theme].set;
    const u = material.uniforms;
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 2.4);
    (u.uFloor.value as THREE.Color).lerp(tmp.set(s.floor), k);
    (u.uWall.value as THREE.Color).lerp(tmp.set(s.wall), k);
    (u.uGlow.value as THREE.Color).lerp(tmp.set(s.glow), k);
    (u.uBokehColor.value as THREE.Color).lerp(tmp.set(s.bokehColor), k);
    u.uGlowStrength.value += (s.glowStrength - u.uGlowStrength.value) * k;
    u.uFolds.value += (s.folds - u.uFolds.value) * k;
    u.uWindow.value += (s.window - u.uWindow.value) * k;
    u.uBokeh.value += (s.bokeh - u.uBokeh.value) * k;
    u.uTime.value = state.clock.elapsedTime;
    if (group.current) group.current.rotation.y = Math.atan2(state.camera.position.x, state.camera.position.z);
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry} material={material} renderOrder={-2} raycast={() => null} />
    </group>
  );
}
