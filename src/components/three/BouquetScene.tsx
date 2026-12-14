"use client";

import { useCallback, useEffect, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { Arrangement } from "@/lib/arrangement";
import type { BouquetConfig } from "@/lib/bouquet";
import type { ThemeId } from "@/lib/themes";
import { themes } from "@/lib/themes";
import { materials } from "@/three/materials";
import { BouquetArrangement } from "./BouquetArrangement";
import { FLOOR_Y } from "./Packaging";
import { ThemeLighting } from "./ThemeLighting";
import { WinterParticles } from "./WinterParticles";

export interface SceneHandle {
  capture: () => string | null;
  resetView: () => void;
}

export interface BouquetSceneProps {
  config: BouquetConfig;
  theme: ThemeId;
  snow: boolean;
  mode: "hero" | "builder" | "preview" | "still";
  /** For mode "still": a fixed camera (radians, and a distance factor). */
  view?: { azimuth: number; elevation: number; zoom: number };
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  handle?: MutableRefObject<SceneHandle | null>;
  className?: string;
  /** Show the scene's own backdrop colour (false: transparent, page draws it). */
  backdrop?: boolean;
  label: string;
  /** Desktop only: shift the subject right by this fraction of the width (text sits on the left). */
  shiftX?: number;
}

const useReducedMotion = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
};

/** Eases the camera out as the bouquet grows; the hero also floats and follows the pointer. */
function CameraRig({ arrangement, mode, reducedMotion, controls, shiftX = 0, view }: { view?: BouquetSceneProps["view"]; shiftX?: number; arrangement: Arrangement | null; mode: BouquetSceneProps["mode"]; reducedMotion: boolean; controls: MutableRefObject<OrbitControlsImpl | null> }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (shiftX && size.width >= 1024) cam.setViewOffset(size.width, size.height, -size.width * shiftX, 0, size.width, size.height);
    else cam.clearViewOffset();
  }, [camera, size.width, size.height, shiftX]);
  const fit = useRef({ distance: 0, settled: false });
  const target = useRef(new THREE.Vector3(0, -0.18, 0));
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (mode !== "hero") return;
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [mode]);

  useEffect(() => {
    fit.current.settled = false;
  }, [arrangement, size.width, size.height]);

  useFrame((state, dt) => {
    const r = arrangement?.radius ?? 0.2;
    const aspect = size.width / Math.max(size.height, 1);
    const narrow = aspect < 0.9 ? Math.pow(1 / Math.max(aspect, 0.45), 0.75) : 1;
    // Tall bouquets (orchids, delphinium) need the camera further back and a little higher.
    const tall = Math.max(0, (arrangement ? arrangement.topY : 0.12) - 0.18);
    const desired = (mode === "hero" ? 1.45 + r * 1.6 : 1.25 + r * 2.1 + tall * 1.8) * Math.min(narrow, 1.7);
    const midY = (mode === "hero" ? -0.22 : -0.2) + tall * 0.45;
    target.current.set(0, midY, 0);
    const k = reducedMotion ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 2.5);
    if (mode === "still") {
      const v = view ?? { azimuth: 0.5, elevation: 0.2, zoom: 1 };
      // Fit the whole bouquet, floor to tallest bloom, in the frame (fov 32°).
      const top = (arrangement?.topY ?? 0.12) + 0.09;
      const tanHalf = Math.tan((16 * Math.PI) / 180);
      const fitH = (top - FLOOR_Y) / (2 * tanHalf);
      const fitW = (r * 2 + 0.12) / (2 * tanHalf * aspect);
      const d = Math.max(fitH, fitW) * 1.18 * v.zoom;
      // close views aim at the blooms, wide views at the whole bouquet
      const ty = v.zoom < 0.8 ? (arrangement?.topY ?? 0.1) - 0.07 : (top + FLOOR_Y) / 2 + 0.02;
      camera.position.set(Math.sin(v.azimuth) * Math.cos(v.elevation) * d, ty + Math.sin(v.elevation) * d, Math.cos(v.azimuth) * Math.cos(v.elevation) * d);
      camera.lookAt(0, ty, 0);
      return;
    }
    if (mode !== "builder") {
      // Slow turntable; the hero also leans toward the pointer.
      const t = state.clock.elapsedTime;
      const follow = mode === "hero" && !reducedMotion;
      const px = follow ? pointer.current.x : 0;
      const py = follow ? pointer.current.y : 0;
      const az = (reducedMotion ? 0.5 : t * 0.08) + px * 0.25;
      const el = 0.2 - py * 0.08;
      const firstFrame = fit.current.distance === 0;
      fit.current.distance = firstFrame ? desired : fit.current.distance + (desired - fit.current.distance) * k;
      const d = fit.current.distance;
      const float = reducedMotion ? 0 : Math.sin(t * 0.6) * 0.012;
      const want = new THREE.Vector3(Math.sin(az) * Math.cos(el) * d, midY + Math.sin(el) * d + float, Math.cos(az) * Math.cos(el) * d);
      if (firstFrame) camera.position.copy(want);
      else camera.position.lerp(want, Math.min(1, k * 1.5));
      camera.lookAt(target.current);
      return;
    }
    const c = controls.current;
    if (!c) return;
    c.target.lerp(target.current, k);
    if (!fit.current.settled) {
      const dir = camera.position.clone().sub(c.target);
      const cur = dir.length();
      const next = cur + (desired - cur) * k;
      camera.position.copy(c.target).add(dir.setLength(next));
      if (Math.abs(desired - next) < 0.005) fit.current.settled = true;
    }
    c.update();
  });
  return null;
}

/** Compiles every shader in parallel before the first frame, so the page never freezes on it. */
function Warmup({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let alive = true;
    const done = () => alive && onReady();
    gl.compileAsync(scene, camera).then(done, done);
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, onReady]);
  return null;
}

/** One hidden mesh per shader family, so warm-up compiles them even for an empty bouquet. */
function Primer() {
  const m = materials();
  const list = [...Object.values(m.petals), m.leaf, m.green, m.accent, m.stem];
  return (
    <group position={[0, -50, 0]} dispose={null}>
      {list.map((mat, i) => (
        <mesh key={i} material={mat} castShadow>
          <planeGeometry args={[0.01, 0.01]} />
        </mesh>
      ))}
    </group>
  );
}

function Capture({ handle, controls }: { handle?: MutableRefObject<SceneHandle | null>; controls: MutableRefObject<OrbitControlsImpl | null> }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    if (!handle) return;
    handle.current = {
      capture: () => {
        gl.render(scene, camera);
        return gl.domElement.toDataURL("image/png");
      },
      resetView: () => {
        const c = controls.current;
        if (!c) return;
        const d = camera.position.distanceTo(c.target);
        camera.position.set(0, c.target.y + d * 0.2, d);
        c.update();
      },
    };
    return () => {
      handle.current = null;
    };
  }, [gl, scene, camera, handle, controls]);
  return null;
}

export default function BouquetScene(props: BouquetSceneProps) {
  const { config, theme, snow, mode, selectedId, onSelect, handle, className, backdrop = true, label } = props;
  const wrapper = useRef<HTMLDivElement>(null);
  const controls = useRef<OrbitControlsImpl | null>(null);
  const reducedMotion = useReducedMotion() || mode === "still";
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const [arrangement, setArrangement] = useState<Arrangement | null>(null);
  const [quality, setQuality] = useState<{ dpr: number; shadows: boolean; snow: number }>({ dpr: 1.5, shadows: true, snow: 260 });

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const lowCores = (navigator.hardwareConcurrency ?? 8) <= 4;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- device capability is only known in the browser
    if (mode === "still") setQuality({ dpr: 1, shadows: true, snow: 220 });
    else setQuality({
      dpr: Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75),
      shadows: !mobile && !lowCores,
      snow: mobile ? 140 : 260,
    });
  }, [mode]);

  // Still renders: tell the capture script when the picture has settled.
  useEffect(() => {
    if (mode !== "still" || !ready) return;
    const t = window.setTimeout(() => (document.documentElement.dataset.sceneReady = "1"), 1500);
    return () => window.clearTimeout(t);
  }, [mode, ready]);

  // Stop rendering when the scene is off screen or the tab is hidden.
  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    let onScreen = true;
    const update = () => setVisible(onScreen && document.visibilityState === "visible");
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const onArrange = useCallback((a: Arrangement) => setArrangement(a), []);
  const interactive = mode === "builder";
  const t = themes[theme];

  return (
    <div ref={wrapper} className={className} role="img" aria-label={label} style={{ touchAction: interactive ? "none" : "auto" }}>
      <Canvas
        frameloop={visible && ready ? "always" : "never"}
        shadows={quality.shadows ? "percentage" : false}
        dpr={quality.dpr}
        camera={{ fov: 32, position: [0, 0.75, 2.2], near: 0.05, far: 30 }}
        gl={{ antialias: true, preserveDrawingBuffer: mode === "builder" || mode === "still", powerPreference: "high-performance", alpha: !backdrop }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
        style={{ background: backdrop ? t.background : "transparent" }}
      >
        <PerformanceMonitor
          onDecline={() => setQuality((q) => ({ ...q, dpr: Math.max(1, q.dpr - 0.5), shadows: false, snow: Math.min(q.snow, 120) }))}
          flipflops={3}
        />
        <ThemeLighting theme={theme} shadows={quality.shadows} floorY={FLOOR_Y} background={backdrop} />
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={2.2} position={[0, 3, 1]} scale={[4, 2, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="rect" intensity={1.2} position={[-3, 1, 1]} scale={[1, 3, 1]} rotation-y={Math.PI / 2} />
          <Lightformer form="rect" intensity={0.9} position={[3, 1, -1]} scale={[1, 3, 1]} rotation-y={-Math.PI / 2} />
          <Lightformer form="ring" intensity={0.6} position={[0, 1, -4]} scale={2} />
        </Environment>
        <BouquetArrangement
          config={config}
          interactive={interactive}
          reducedMotion={reducedMotion}
          selectedId={selectedId}
          onSelect={onSelect}
          onArrange={onArrange}
        />
        <WinterParticles active={snow && t.snow} count={quality.snow} reducedMotion={reducedMotion} />
        {interactive && (
          <OrbitControls
            ref={controls}
            makeDefault
            enablePan={false}
            enableDamping
            dampingFactor={0.08}
            rotateSpeed={0.7}
            zoomSpeed={0.6}
            minDistance={0.8}
            maxDistance={4.5}
            minPolarAngle={0.25}
            maxPolarAngle={Math.PI / 2 + 0.12}
          />
        )}
        <CameraRig view={props.view} shiftX={props.shiftX} arrangement={arrangement} mode={mode} reducedMotion={reducedMotion} controls={controls} />
        <Capture handle={handle} controls={controls} />
        {!ready && <Primer />}
        <Warmup onReady={onReady} />
      </Canvas>
    </div>
  );
}
