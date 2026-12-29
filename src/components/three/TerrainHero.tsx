"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { createNoise2D } from "simplex-noise";

// Seeded PRNG (mulberry32) so terrain looks identical on every visit
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TERRAIN_SIZE = 7.4;
const MAX_HEIGHT = 2.15;

function createHeightSampler(seed = 2026) {
  const noise2D = createNoise2D(mulberry32(seed));

  return (x: number, z: number): number => {
    const nx = x / (TERRAIN_SIZE * 0.5);
    const nz = z / (TERRAIN_SIZE * 0.5);

    // 5-octave fBm for crisp alpine mountain feel
    let amp = 0.56;
    let freq = 0.85;
    let sum = 0;
    let norm = 0;
    for (let i = 0; i < 5; i++) {
      const n = noise2D(nx * freq + 1.7, nz * freq - 0.8);
      // Ridged noise blend gives dramatic trail crests
      const ridge = 1.0 - Math.abs(n);
      sum += (ridge * 0.68 + (n * 0.5 + 0.5) * 0.32) * amp;
      norm += amp;
      amp *= 0.48;
      freq *= 2.08;
    }
    const fbm = sum / norm;

    // Main ridge peak slightly off-center + secondary peak
    const p1 = Math.exp(-((nx - 0.12) ** 2 + (nz + 0.16) ** 2) * 2.15);
    const p2 = Math.exp(-((nx + 0.38) ** 2 + (nz - 0.22) ** 2) * 3.1) * 0.62;
    const p3 = Math.exp(-((nx - 0.46) ** 2 + (nz - 0.34) ** 2) * 4.2) * 0.45;
    const ridgeLine = Math.exp(-((nx + nz * 0.55 - 0.05) ** 2) * 3.6) * 0.35;

    // Gentle pedestal falloff at the outer border
    const edge = Math.max(Math.abs(nx), Math.abs(nz));
    const edgeMask = 1.0 - Math.pow(Math.min(1, Math.max(0, (edge - 0.78) / 0.25)), 2.2) * 0.42;

    const raw = (fbm * 0.75 + p1 * 0.85 + p2 + p3 + ridgeLine) * edgeMask;
    return Math.max(0.18, raw * MAX_HEIGHT * 0.78);
  };
}

function buildTerrainSideWalls(
  size: number,
  segments: number,
  sampleHeight: (x: number, z: number) => number,
  baseY = 0
) {
  const half = size / 2;
  const positions: number[] = [];
  const normals: number[] = [];

  const pushQuad = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    d: [number, number, number],
    n: [number, number, number]
  ) => {
    positions.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let i = 0; i < 6; i++) normals.push(...n);
  };

  for (let i = 0; i < segments; i++) {
    const t0 = -half + (i / segments) * size;
    const t1 = -half + ((i + 1) / segments) * size;

    // Front (+Z)
    pushQuad(
      [t0, sampleHeight(t0, half), half],
      [t0, baseY, half],
      [t1, baseY, half],
      [t1, sampleHeight(t1, half), half],
      [0, 0, 1]
    );
    // Back (-Z)
    pushQuad(
      [t1, sampleHeight(t1, -half), -half],
      [t1, baseY, -half],
      [t0, baseY, -half],
      [t0, sampleHeight(t0, -half), -half],
      [0, 0, -1]
    );
    // Right (+X)
    pushQuad(
      [half, sampleHeight(half, t1), t1],
      [half, baseY, t1],
      [half, baseY, t0],
      [half, sampleHeight(half, t0), t0],
      [1, 0, 0]
    );
    // Left (-X)
    pushQuad(
      [-half, sampleHeight(-half, t0), t0],
      [-half, baseY, t0],
      [-half, baseY, t1],
      [-half, sampleHeight(-half, t1), t1],
      [-1, 0, 0]
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return geo;
}

const TERRAIN_VERTEX = /* glsl */ `
  varying float vHeight;
  varying vec3 vNormalDir;
  varying vec3 vWorldPos;

  void main() {
    vHeight = position.y;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormalDir = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const TERRAIN_FRAGMENT = /* glsl */ `
  uniform float uMaxHeight;
  uniform vec3 uKeyLightDir;
  uniform vec3 uRimLightDir;
  uniform float uTime;

  varying float vHeight;
  varying vec3 vNormalDir;
  varying vec3 vWorldPos;

  void main() {
    float h = clamp(vHeight / uMaxHeight, 0.0, 1.0);

    // Midnight alpine slate-navy palette matching Stitch DESIGN.md
    vec3 valley = vec3(0.082, 0.105, 0.165);
    vec3 forest = vec3(0.125, 0.158, 0.235);
    vec3 ridge = vec3(0.22, 0.265, 0.355);
    vec3 summit = vec3(0.45, 0.49, 0.57);

    vec3 baseColor = mix(valley, forest, smoothstep(0.08, 0.38, h));
    baseColor = mix(baseColor, ridge, smoothstep(0.36, 0.72, h));
    baseColor = mix(baseColor, summit, smoothstep(0.7, 0.98, h));

    // Anti-aliased topographic contour lines
    float contourFreq = 22.0;
    float cVal = h * contourFreq;
    float fw = max(fwidth(cVal), 0.002);
    float minorLine = 1.0 - smoothstep(0.0, fw * 1.45, abs(fract(cVal - 0.5) - 0.5));

    float majorFreq = contourFreq / 5.0;
    float mVal = h * majorFreq;
    float mfw = max(fwidth(mVal), 0.002);
    float majorLine = 1.0 - smoothstep(0.0, mfw * 1.6, abs(fract(mVal - 0.5) - 0.5));

    // Subtle physical carved step shadow under contours
    vec3 n = normalize(vNormalDir);
    float diff = max(dot(n, normalize(uKeyLightDir)), 0.0);
    float rim = pow(max(dot(n, normalize(uRimLightDir)), 0.0), 1.8);
    float amb = 0.32 + h * 0.14;

    // Warm terracotta bounce along the central summit crest
    float warmPulse = 0.88 + 0.12 * sin(uTime * 1.2);
    float centerGlow = exp(-dot(vWorldPos.xz, vWorldPos.xz) * 0.09) * h;
    vec3 lit = baseColor * (amb + diff * 0.92) + vec3(0.847, 0.706, 0.604) * rim * 0.18;
    lit += vec3(0.878, 0.478, 0.373) * centerGlow * 0.18 * warmPulse;

    // Apply minor subtle carved lines + warm sand-amber major contours
    lit = mix(lit, lit + vec3(0.09, 0.11, 0.16), minorLine * 0.46);
    lit = mix(lit, vec3(0.847, 0.706, 0.604), majorLine * 0.34);

    gl_FragColor = vec4(lit, 1.0);
  }
`;

interface DioramaSceneProps {
  isMobile: boolean;
  reducedMotion: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

function DioramaScene({
  isMobile,
  reducedMotion,
  scrollProgressRef,
  pointerRef,
}: DioramaSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const tubeRef = useRef<THREE.Mesh>(null);
  const runnerRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const drawProgressRef = useRef(reducedMotion ? 1 : 0);
  const loopProgressRef = useRef(0.18);
  const { camera } = useThree();

  const segments = isMobile ? 90 : 180;

  const {
    terrainGeo,
    sidesGeo,
    routeCurve,
    routeTubeGeo,
    totalTubeIndices,
    startPoint,
    finishPoint,
    summitPoint,
    shaderMaterial,
  } = useMemo(() => {
    const sample = createHeightSampler(2026);

    const plane = new THREE.PlaneGeometry(TERRAIN_SIZE, TERRAIN_SIZE, segments, segments);
    plane.rotateX(-Math.PI / 2);
    const pos = plane.attributes.position as THREE.BufferAttribute;
    let maxH = 0;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = sample(x, z);
      if (y > maxH) maxH = y;
      pos.setY(i, y);
    }
    plane.computeVertexNormals();

    const sides = buildTerrainSideWalls(TERRAIN_SIZE, Math.min(segments, 96), sample, 0);

    // Trail route control points winding up to the central summit and down
    const rawXZ: Array<[number, number]> = [
      [-2.85, 2.55],
      [-2.15, 2.05],
      [-2.35, 1.35],
      [-1.55, 1.05],
      [-1.15, 0.45],
      [-0.45, 0.65],
      [0.05, 0.12],
      [-0.12, -0.45],
      [0.48, -0.62],
      [0.95, -0.95],
      [1.65, -0.58],
      [2.15, -1.25],
      [2.58, -1.95],
      [2.95, -2.55],
    ];

    const curvePts = rawXZ.map(([x, z]) => new THREE.Vector3(x, sample(x, z) + 0.11, z));
    const baseCurve = new THREE.CatmullRomCurve3(curvePts, false, "centripetal", 0.55);
    // Re-sample densely against actual terrain height so route never dips inside slopes
    const densePts: THREE.Vector3[] = [];
    const sampleCount = 72;
    for (let i = 0; i <= sampleCount; i++) {
      const pt = baseCurve.getPoint(i / sampleCount);
      const groundY = sample(pt.x, pt.z);
      densePts.push(new THREE.Vector3(pt.x, Math.max(pt.y, groundY + 0.085), pt.z));
    }
    const curve = new THREE.CatmullRomCurve3(densePts, false, "centripetal", 0.5);
    const tubeGeo = new THREE.TubeGeometry(curve, isMobile ? 160 : 240, 0.055, 10, false);
    const totalIndices = tubeGeo.index ? tubeGeo.index.count : tubeGeo.attributes.position.count;

    // Locate summit marker point along route
    let bestPt = densePts[0];
    for (const p of densePts) {
      if (p.y > bestPt.y) bestPt = p;
    }

    const material = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_VERTEX,
      fragmentShader: TERRAIN_FRAGMENT,
      uniforms: {
        uMaxHeight: { value: maxH },
        uKeyLightDir: { value: new THREE.Vector3(4.5, 6.2, 3.8) },
        uRimLightDir: { value: new THREE.Vector3(-4.0, 2.5, -5.0) },
        uTime: { value: 0 },
      },
    });

    return {
      terrainGeo: plane,
      sidesGeo: sides,
      routeCurve: curve,
      routeTubeGeo: tubeGeo,
      totalTubeIndices: totalIndices,
      startPoint: curvePts[0],
      finishPoint: curvePts[curvePts.length - 1],
      summitPoint: bestPt,
      shaderMaterial: material,
    };
  }, [segments, isMobile]);

  useEffect(() => {
    if (reducedMotion) {
      routeTubeGeo.setDrawRange(0, totalTubeIndices);
    } else {
      routeTubeGeo.setDrawRange(0, 0);
    }
    return () => {
      terrainGeo.dispose();
      sidesGeo.dispose();
      routeTubeGeo.dispose();
      shaderMaterial.dispose();
    };
  }, [terrainGeo, sidesGeo, routeTubeGeo, shaderMaterial, totalTubeIndices, reducedMotion]);

  const tempVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    shaderMaterial.uniforms.uTime.value = reducedMotion ? 0 : t;

    // 1. Draw the orange trail route smoothly over ~2.8s on load
    if (!reducedMotion && drawProgressRef.current < 1) {
      drawProgressRef.current = Math.min(1, drawProgressRef.current + delta / 2.8);
      const eased = 1 - Math.pow(1 - drawProgressRef.current, 3);
      const count = Math.floor(totalTubeIndices * eased);
      // Keep multiples of 3 for clean triangles
      routeTubeGeo.setDrawRange(0, count - (count % 3));
    }

    // 2. Glowing runner beacon looping along the trail
    if (runnerRef.current && haloRef.current) {
      if (!reducedMotion) {
        loopProgressRef.current = (loopProgressRef.current + delta * 0.075) % 1;
      }
      const posT = reducedMotion ? 0.52 : loopProgressRef.current;
      routeCurve.getPointAt(posT, tempVec);
      runnerRef.current.position.copy(tempVec);
      runnerRef.current.position.y += 0.05;
      haloRef.current.position.copy(runnerRef.current.position);
      const pulse = reducedMotion ? 1 : 1 + 0.35 * Math.sin(t * 4.2);
      haloRef.current.scale.setScalar(pulse);
    }

    // 3. Slow elegant turntable + mouse parallax tilt
    if (groupRef.current) {
      const autoYaw = reducedMotion ? -0.45 : -0.42 + Math.sin(t * 0.18) * 0.28 + t * 0.05;
      const targetRotY = autoYaw + pointerRef.current.x * 0.26;
      const targetRotX = pointerRef.current.y * 0.12;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.05
      );
    }

    // 4. Subtle scroll-linked camera tilt & zoom (framed with headroom for summit flag + walnut plinth)
    const sp = scrollProgressRef.current;
    const baseZ = isMobile ? 13.4 : 12.6;
    const baseY = isMobile ? 7.2 : 6.8;
    const targetCamZ = baseZ - sp * 1.1;
    const targetCamY = baseY + sp * 1.1;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.06);
    camera.lookAt(0, 0.45, 0);
  });

  return (
    <>
      <color attach="background" args={["#131826"]} />
      <fog attach="fog" args={["#131826", 16, 32]} />

      <ambientLight intensity={0.5} />
      <directionalLight position={[6, 10, 5]} intensity={1.55} color="#F4F1EC" />
      <directionalLight position={[-6, 4, -6]} intensity={0.9} color="#D8B49A" />
      <pointLight position={[0, 2.5, 0]} intensity={2.1} distance={8} color="#E07A5F" />

      <group ref={groupRef} position={[0, -0.55, 0]} rotation={[0, -0.45, 0]}>
        {/* Sculpted terrain top surface with anti-aliased contour shader */}
        <mesh geometry={terrainGeo} material={shaderMaterial} />

        {/* Solid side walls matching the midnight slate block */}
        <mesh geometry={sidesGeo}>
          <meshStandardMaterial color="#181E2E" roughness={0.86} metalness={0.08} />
        </mesh>

        {/* Subtle warm recessed LED glow under the model block */}
        <mesh position={[0, -0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[TERRAIN_SIZE + 0.34, TERRAIN_SIZE + 0.34]} />
          <meshBasicMaterial color="#E07A5F" transparent opacity={0.3} />
        </mesh>

        {/* Dark walnut wood plinth base */}
        <mesh position={[0, -0.3, 0]}>
          <boxGeometry args={[TERRAIN_SIZE + 0.92, 0.56, TERRAIN_SIZE + 0.92]} />
          <meshStandardMaterial color="#3B281B" roughness={0.62} metalness={0.08} />
        </mesh>

        {/* Lower chamfer shadow tier */}
        <mesh position={[0, -0.62, 0]}>
          <boxGeometry args={[TERRAIN_SIZE + 1.06, 0.14, TERRAIN_SIZE + 1.06]} />
          <meshStandardMaterial color="#24170E" roughness={0.78} metalness={0.05} />
        </mesh>

        {/* Brushed brass nameplate on front of walnut base */}
        <mesh position={[0, -0.28, (TERRAIN_SIZE + 0.92) / 2 + 0.025]}>
          <boxGeometry args={[1.65, 0.24, 0.05]} />
          <meshStandardMaterial color="#D8B49A" roughness={0.32} metalness={0.82} />
        </mesh>

        {/* Animated terracotta trail route tube */}
        <mesh ref={tubeRef} geometry={routeTubeGeo}>
          <meshStandardMaterial
            color="#E07A5F"
            emissive="#E07A5F"
            emissiveIntensity={1.55}
            roughness={0.28}
            metalness={0.1}
            toneMapped={false}
          />
        </mesh>

        {/* Moving glowing runner beacon */}
        <mesh ref={runnerRef}>
          <sphereGeometry args={[0.11, 20, 20]} />
          <meshBasicMaterial color="#FFF3E6" toneMapped={false} />
        </mesh>
        <mesh ref={haloRef}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshBasicMaterial color="#D8B49A" transparent opacity={0.38} depthWrite={false} />
        </mesh>

        {/* Start marker (sand-amber dot + pole) */}
        <group position={[startPoint.x, startPoint.y, startPoint.z]}>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.44, 8]} />
            <meshStandardMaterial color="#D8B49A" emissive="#D8B49A" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, 0.46, 0]}>
            <sphereGeometry args={[0.085, 14, 14]} />
            <meshBasicMaterial color="#D8B49A" toneMapped={false} />
          </mesh>
        </group>

        {/* Summit flag marker */}
        <group position={[summitPoint.x, summitPoint.y, summitPoint.z]}>
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.68, 8]} />
            <meshStandardMaterial color="#E6E8F0" roughness={0.3} metalness={0.6} />
          </mesh>
          <mesh position={[0.14, 0.56, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.12, 0.28, 3]} />
            <meshBasicMaterial color="#E07A5F" toneMapped={false} />
          </mesh>
        </group>

        {/* Finish marker */}
        <group position={[finishPoint.x, finishPoint.y, finishPoint.z]}>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.44, 8]} />
            <meshStandardMaterial color="#E07A5F" emissive="#E07A5F" emissiveIntensity={0.7} />
          </mesh>
          <mesh position={[0, 0.46, 0]}>
            <octahedronGeometry args={[0.11, 0]} />
            <meshBasicMaterial color="#E07A5F" toneMapped={false} />
          </mesh>
        </group>
      </group>
    </>
  );
}

class CanvasErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export default function TerrainHero() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);
  const [inView, setInView] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const mqMobile = window.matchMedia("(max-width: 768px)");
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setIsMobile(mqMobile.matches);
      setReducedMotion(mqMotion.matches);
    };
    update();
    mqMobile.addEventListener("change", update);
    mqMotion.addEventListener("change", update);

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const handleScroll = () => {
      const h = window.innerHeight || 800;
      scrollProgressRef.current = Math.max(0, Math.min(1, window.scrollY / h));
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.01 }
    );
    if (wrapperRef.current) observer.observe(wrapperRef.current);

    return () => {
      mqMobile.removeEventListener("change", update);
      mqMotion.removeEventListener("change", update);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  const fallback = (
    <div className="relative h-full w-full overflow-hidden bg-[#0A0D0B]">
      <img
        src="/images/route-model-hero.jpg"
        alt="Mô hình route chạy trail 3D trên đế gỗ óc chó"
        className="h-full w-full object-cover opacity-65"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0A0D0B] via-[#0A0D0B]/70 to-transparent" />
    </div>
  );

  if (contextLost) return fallback;

  return (
    <div ref={wrapperRef} className="h-full w-full">
      <CanvasErrorBoundary fallback={fallback}>
        <Canvas
          dpr={[1, 1.75]}
          frameloop={inView ? "always" : "never"}
          camera={{ fov: 38, near: 0.1, far: 60, position: [0.4, 6.8, 12.6] }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            alpha: false,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              setContextLost(true);
            });
          }}
        >
          <DioramaScene
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            scrollProgressRef={scrollProgressRef}
            pointerRef={pointerRef}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
