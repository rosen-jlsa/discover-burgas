"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { DiscoverablePlace } from "@/lib/discovery";

export type BookSceneProps = {
  items: DiscoverablePlace[];
  index: number;
  active: boolean;
  selectedId?: string;
  onPick: (item: DiscoverablePlace) => void;
  onUnavailable: () => void;
};
function coverTexture(item: DiscoverablePlace) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { canvas, texture, item };
}
function Book({
  item,
  offset,
  active,
  chosen,
  onPick,
}: {
  item: DiscoverablePlace;
  offset: number;
  active: boolean;
  chosen: boolean;
  onPick: BookSceneProps["onPick"];
}) {
  const group = useRef<THREE.Group>(null),
    hinge = useRef<THREE.Group>(null),
    hovered = useRef(false);
  const invalidate = useThree((state) => state.invalidate);
  const [initialPosition] = useState<[number, number, number]>(() => [
    offset * 1.48,
    0,
    -Math.abs(offset) * 0.12,
  ]);
  const asset = useMemo(() => coverTexture(item), [item]);
  useEffect(() => {
    let disposed = false;
    const ctx = asset.canvas.getContext("2d")!;
    const fonts = getComputedStyle(document.body);
    const uiFont = fonts.getPropertyValue("--font-ui").trim() || "sans-serif";
    const editorialFont =
      fonts.getPropertyValue("--font-editorial").trim() || "Georgia, serif";
    let photo: HTMLImageElement | null = null;
    const draw = () => {
      if (disposed) return;
      ctx.fillStyle = item.kind === "place" ? "#ECECEC" : "#FF8A75";
      ctx.fillRect(0, 0, 512, 768);
      if (photo) {
        const scale = Math.max(512 / photo.width, 490 / photo.height);
        const w = photo.width * scale,
          h = photo.height * scale;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, 512, 490);
        ctx.clip();
        ctx.drawImage(photo, (512 - w) / 2, (490 - h) / 2, w, h);
        ctx.restore();
      } else {
        ctx.fillStyle = "#030616";
        ctx.fillRect(0, 0, 512, 490);
        ctx.strokeStyle = "#FF8A75";
        ctx.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.arc(256, 245, 40 + i * 30, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = "#FF3D19";
      ctx.fillRect(0, 490, 512, 8);
      ctx.fillStyle = "#030616";
      ctx.font = `600 16px ${uiFont}`;
      ctx.fillText("DISCOVER BURGAS", 32, 535);
      ctx.font = `500 34px ${editorialFont}`;
      const words = item.name.split(/\s+/);
      let line = "",
        y = 585;
      for (const word of words) {
        if (ctx.measureText(`${line} ${word}`).width > 450 && line) {
          ctx.fillText(line, 32, y);
          y += 43;
          line = word;
          if (y > 685) break;
        } else line = line ? `${line} ${word}` : word;
      }
      if (y <= 685) ctx.fillText(line, 32, y);
      ctx.font = `16px ${uiFont}`;
      ctx.fillText(item.area, 32, 738);
      // Three.js textures are mutable GPU resources, not React state.
      // eslint-disable-next-line react-hooks/immutability
      asset.texture.needsUpdate = true;
      invalidate();
    };
    draw();
    document.fonts.ready.then(draw);
    if (item.image) {
      const image = new window.Image();
      image.onload = () => {
        photo = image;
        draw();
      };
      image.src = item.image;
    }
    return () => {
      disposed = true;
      asset.texture.dispose();
    };
  }, [asset, item, invalidate]);
  useFrame((state, delta) => {
    const g = group.current;
    if (!g || !hinge.current) return;
    const k = 1 - Math.exp(-delta * (active ? 5 : 8));
    const target = new THREE.Vector3(
      offset * 1.48,
      chosen ? 0.25 : 0,
      chosen ? 1.2 : -Math.abs(offset) * 0.12,
    );
    g.position.lerp(target, k);
    const yaw = chosen
      ? -0.1
      : -0.17 - offset * 0.045 + (hovered.current ? state.pointer.x * 0.16 : 0);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, yaw, k);
    g.rotation.x = THREE.MathUtils.lerp(
      g.rotation.x,
      hovered.current ? state.pointer.y * -0.08 : 0,
      k,
    );
    const angle = chosen ? -1.65 : 0;
    hinge.current.rotation.y = THREE.MathUtils.lerp(
      hinge.current.rotation.y,
      angle,
      k,
    );
    if (
      Math.abs(g.rotation.y - yaw) > 0.002 ||
      Math.abs(g.position.x - target.x) > 0.002 ||
      Math.abs(g.position.z - target.z) > 0.002 ||
      Math.abs(hinge.current.rotation.y - angle) > 0.002
    )
      state.invalidate();
  });
  return (
    <group
      ref={group}
      position={initialPosition}
      onPointerOver={() => {
        hovered.current = true;
        invalidate();
      }}
      onPointerOut={() => {
        hovered.current = false;
        invalidate();
      }}
      onPointerMove={() => invalidate()}
      onClick={(e) => {
        e.stopPropagation();
        onPick(item);
      }}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.14, 1.76, 0.16]} />
        <meshStandardMaterial color="#ECECEC" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0, -0.105]} castShadow>
        <boxGeometry args={[1.2, 1.84, 0.045]} />
        <meshStandardMaterial color="#FF8A75" roughness={0.55} />
      </mesh>
      <mesh position={[-0.59, 0, 0]} castShadow>
        <boxGeometry args={[0.045, 1.84, 0.24]} />
        <meshStandardMaterial color="#FF3D19" roughness={0.65} />
      </mesh>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} position={[0.577, 0, -0.06 + i * 0.03]}>
          <boxGeometry args={[0.006, 1.72, 0.003]} />
          <meshStandardMaterial color="#bfc0c6" />
        </mesh>
      ))}
      <group ref={hinge} position={[-0.59, 0, 0.12]}>
        <mesh position={[0.59, 0, 0]} castShadow>
          <boxGeometry args={[1.2, 1.84, 0.035]} />
          <meshStandardMaterial color="#FF8A75" roughness={0.55} />
        </mesh>
        <mesh position={[0.59, 0, 0.02]}>
          <planeGeometry args={[1.19, 1.83]} />
          <meshStandardMaterial map={asset.texture} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}
export default function BookScene({
  items,
  index,
  active,
  selectedId,
  onPick,
  onUnavailable,
}: BookSceneProps) {
  const visible = items
    .map((item, i) => ({ item, offset: i - index }))
    .filter((v) => Math.abs(v.offset) <= 3);
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, 1.25]}
      frameloop="demand"
      camera={{ position: [0, 1.1, 6], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      onCreated={({ gl, camera }) => {
        gl.domElement.dataset.renderer = "threejs";
        camera.lookAt(0, 0, 0);
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onUnavailable();
          },
          { once: true },
        );
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={1.7} />
      <hemisphereLight args={["#ECECEC", "#FF8A75", 1.2]} />
      <directionalLight
        castShadow
        position={[1, 5, 5]}
        intensity={3}
        shadow-mapSize={[512, 512]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-normalBias={0.03}
      />
      {visible.map((v) => (
        <Book
          key={v.item.id}
          {...v}
          active={active}
          chosen={selectedId === v.item.id}
          onPick={onPick}
        />
      ))}
      <mesh
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.95, 0]}
      >
        <planeGeometry args={[30, 15]} />
        <shadowMaterial opacity={0.45} />
      </mesh>
    </Canvas>
  );
}
