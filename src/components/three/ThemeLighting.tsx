"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { themes, type ThemeId } from "@/lib/themes";
import { Backdrop } from "./Backdrop";

interface Props {
  theme: ThemeId;
  shadows: boolean;
  floorY: number;
  /** Paint the background colour into the canvas (off when the page draws its own ground). */
  background?: boolean;
}

/** Lights, fog, background and shadow strength, eased toward the active atmosphere. */
export function ThemeLighting({ theme, shadows, floorY, background = true }: Props) {
  const { scene, gl } = useThree();
  const hemi = useRef<THREE.HemisphereLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const shadowMat = useRef<THREE.ShadowMaterial>(null);
  const contact = useRef<THREE.MeshBasicMaterial>(null);
  const tmp = useMemo(() => new THREE.Color(), []);
  const keyPos = useMemo(() => new THREE.Vector3(), []);
  const rimPos = useMemo(() => new THREE.Vector3(), []);
  const first = useRef(true);

  const contactTexture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,0.55)");
    g.addColorStop(0.45, "rgba(0,0,0,0.2)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => contactTexture.dispose(), [contactTexture]);

  useEffect(() => {
    const t = themes[theme];
    if (!scene.background && background) scene.background = new THREE.Color(t.background);
    if (!scene.fog) scene.fog = new THREE.FogExp2(t.fog, t.fogDensity);
  }, [scene, theme, background]);

  useFrame((_, dt) => {
    const t = themes[theme];
    const k = first.current ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 2.4);
    first.current = false;
    const lerpC = (c: THREE.Color, hex: string) => c.lerp(tmp.set(hex), k);
    const lerpN = (a: number, b: number) => a + (b - a) * k;
    if (background && scene.background instanceof THREE.Color) lerpC(scene.background, t.background);
    if (scene.fog instanceof THREE.FogExp2) {
      lerpC(scene.fog.color, t.fog);
      scene.fog.density = lerpN(scene.fog.density, t.fogDensity);
    }
    scene.environmentIntensity = lerpN(scene.environmentIntensity ?? 1, t.envIntensity);
    gl.toneMappingExposure = lerpN(gl.toneMappingExposure, t.exposure);
    if (hemi.current) {
      lerpC(hemi.current.color, t.hemiSky);
      lerpC(hemi.current.groundColor, t.hemiGround);
      hemi.current.intensity = lerpN(hemi.current.intensity, t.hemiIntensity);
    }
    if (key.current) {
      lerpC(key.current.color, t.key.color);
      key.current.intensity = lerpN(key.current.intensity, t.key.intensity);
      key.current.position.lerp(keyPos.set(...t.key.position), k);
    }
    if (rim.current) {
      lerpC(rim.current.color, t.rim.color);
      rim.current.intensity = lerpN(rim.current.intensity, t.rim.intensity);
      rim.current.position.lerp(rimPos.set(...t.rim.position), k);
    }
    if (fill.current) {
      lerpC(fill.current.color, t.fill.color);
      fill.current.intensity = lerpN(fill.current.intensity, t.fill.intensity);
    }
    if (shadowMat.current) shadowMat.current.opacity = lerpN(shadowMat.current.opacity, t.shadowOpacity);
    if (contact.current) contact.current.opacity = lerpN(contact.current.opacity, Math.min(1, t.shadowOpacity * 2.4));
  });

  return (
    <>
      <hemisphereLight ref={hemi} intensity={1} />
      <directionalLight
        ref={key}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-2.2}
        shadow-camera-right={2.2}
        shadow-camera-top={2.2}
        shadow-camera-bottom={-2.2}
        shadow-camera-near={0.5}
        shadow-camera-far={10}
      />
      <directionalLight ref={rim} />
      <directionalLight ref={fill} position={[0, 1.2, 3]} />
      {background && <Backdrop theme={theme} floorY={floorY} />}
      <mesh rotation-x={-Math.PI / 2} position={[0, floorY, 0]} receiveShadow>
        <planeGeometry args={[8, 8]} />
        <shadowMaterial ref={shadowMat} transparent opacity={0.2} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, floorY + 0.001, 0]}>
        <planeGeometry args={[0.9, 0.9]} />
        <meshBasicMaterial ref={contact} map={contactTexture} transparent depthWrite={false} opacity={0.4} />
      </mesh>
    </>
  );
}
