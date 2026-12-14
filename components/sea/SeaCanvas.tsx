"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { fragmentShader, vertexShader } from "./shaders";

type Props = { active: boolean; density: "high" | "medium"; onReady?: () => void };

const EXTENT_X = 7;
const Z_NEAR = 2.2;
const Z_FAR = -6;

function Field({ density }: { density: Props["density"] }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const { gl, camera } = useThree();
  const pointer = useRef({ x: 0, y: 0, inside: false });
  const target = useMemo(() => new THREE.Vector2(0, 0), []);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);
  const look = useMemo(() => new THREE.Vector3(0, 0.25, -1.8), []);

  const geometry = useMemo(() => {
    const cols = density === "high" ? 280 : 180;
    const rows = density === "high" ? 130 : 84;
    const pos = new Float32Array(cols * rows * 3);
    let k = 0;
    for (let r = 0; r < rows; r++) {
      // Rows are spaced more tightly toward the horizon so the far field reads as dense ridges.
      const v = r / (rows - 1);
      const z = Z_FAR + (Z_NEAR - Z_FAR) * Math.pow(v, 1.35);
      for (let c = 0; c < cols; c++) {
        pos[k++] = -EXTENT_X + (2 * EXTENT_X * c) / (cols - 1);
        pos[k++] = 0;
        pos[k++] = z;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -2), 12);
    return g;
  }, [density]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uMouseStrength: { value: 0 },
      uSize: { value: 9.5 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 1.75) },
      uColor: { value: new THREE.Color("#151412") },
      uAccent: { value: new THREE.Color("#d4471b") },
    }),
    [],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  // Listen on window so content layered above the canvas doesn't block the interaction.
  useEffect(() => {
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.current.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      pointer.current.inside = e.pointerType === "mouse" && e.clientY > r.top - r.height * 0.6 && e.clientY < r.bottom;
    };
    const onLeave = () => (pointer.current.inside = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [gl]);

  useFrame((state, delta) => {
    const m = material.current;
    if (!m) return;
    const dt = Math.min(delta, 0.05);
    m.uniforms.uTime.value += dt;

    const p = pointer.current;
    // Camera drifts gently with the cursor for parallax.
    camera.position.x += (p.x * 0.35 - camera.position.x) * 0.03;
    camera.position.y += (1.35 + p.y * 0.08 - camera.position.y) * 0.03;
    camera.lookAt(look);

    let strength = 0;
    if (p.inside) {
      ndc.set(p.x, Math.min(p.y, 0.6));
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(plane, hit)) {
        target.set(hit.x, Math.max(Z_FAR, Math.min(Z_NEAR, hit.z)));
        strength = 1;
      }
    }
    const mouse = m.uniforms.uMouse.value as THREE.Vector2;
    mouse.lerp(target, 0.08);
    m.uniforms.uMouseStrength.value += (strength - m.uniforms.uMouseStrength.value) * 0.05;
    void state;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
}

export default function SeaCanvas({ active, density, onReady }: Props) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power", premultipliedAlpha: true }}
      camera={{ fov: 32, near: 0.1, far: 40, position: [0, 1.35, 4.6] }}
      onCreated={() => onReady?.()}
      aria-hidden
      style={{ pointerEvents: "none" }}
    >
      <Field density={density} />
    </Canvas>
  );
}
