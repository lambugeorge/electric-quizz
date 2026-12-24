"use client";

import { getComponent } from "@nordicgrid/catalog";
import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { useLab } from "@/components/LabProvider";
import { spanOf, type PlacedPart } from "@/lib/placement";

export default function CabinetCanvas() {
  const [loop, setLoop] = useState<"demand" | "never">("demand");
  const token = useLabToken();

  useEffect(() => {
    const onHide = () => setLoop(document.hidden ? "never" : "demand");
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, []);

  return (
    <Canvas
      frameloop={loop}
      dpr={[1, 1.5]}
      camera={{ position: [0.05, 0.28, 0.62], fov: 35 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#121920"]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[0.8, 1.4, 1.1]} intensity={1.35} />
      <Cabinet token={token} />
      <DemandControls />
    </Canvas>
  );
}

function useLabToken(): string {
  const lab = useLab();
  return JSON.stringify({
    placed: lab.placed,
    selectedUid: lab.selectedUid,
    exploded: lab.exploded,
    xray: lab.xray,
    doorOpen: lab.doorOpen,
  });
}

function DemandControls() {
  const invalidate = useThree((state) => state.invalidate);
  return <OrbitControls enablePan maxPolarAngle={Math.PI / 1.7} minDistance={0.22} maxDistance={1.35} onChange={() => invalidate()} />;
}

function Cabinet({ token }: { token: string }) {
  const invalidate = useThree((state) => state.invalidate);
  const lab = useLab();
  useEffect(() => {
    invalidate();
  }, [invalidate, token]);

  const wallOpacity = lab.xray ? 0.18 : 0.92;
  const doorZ = lab.doorOpen ? 0.2 : 0.11;
  const doorAngle = lab.doorOpen ? -0.7 : 0;

  return (
    <group>
      <mesh position={[0, 0.16, -0.02]}>
        <boxGeometry args={[0.42, 0.36, 0.012]} />
        <meshStandardMaterial color="#1c2733" />
      </mesh>
      <CabinetWall position={[-0.206, 0.16, 0.05]} size={[0.012, 0.36, 0.14]} opacity={wallOpacity} />
      <CabinetWall position={[0.206, 0.16, 0.05]} size={[0.012, 0.36, 0.14]} opacity={wallOpacity} />
      <CabinetWall position={[0, 0.334, 0.05]} size={[0.42, 0.012, 0.14]} opacity={wallOpacity} />
      <CabinetWall position={[0, -0.014, 0.05]} size={[0.42, 0.012, 0.14]} opacity={wallOpacity} />
      <mesh position={[0, 0.3, 0.04]}>
        <boxGeometry args={[0.36, 0.028, 0.04]} />
        <meshStandardMaterial color="#303841" />
      </mesh>
      <mesh position={[0, 0.03, 0.04]}>
        <boxGeometry args={[0.36, 0.028, 0.04]} />
        <meshStandardMaterial color="#303841" />
      </mesh>
      <mesh position={[0, 0.055, 0.045]}>
        <boxGeometry args={[0.36, 0.008, 0.035]} />
        <meshStandardMaterial color="#c5ced6" metalness={0.65} roughness={0.35} />
      </mesh>
      <group position={[0.2, 0.16, doorZ]} rotation={[0, doorAngle, 0]}>
        <mesh position={[-0.2, 0, 0]}>
          <boxGeometry args={[0.4, 0.34, 0.01]} />
          <meshStandardMaterial color="#243140" transparent opacity={lab.xray ? 0.15 : 0.96} />
        </mesh>
        {lab.placed.filter((part) => getComponent(part.specId)?.mount === "door").map((part) => (
          <DoorSensor key={part.uid} part={part} />
        ))}
      </group>
      {lab.placed.filter((part) => getComponent(part.specId)?.mount === "din").map((part, index) => (
        <DinPart key={part.uid} part={part} lift={lab.exploded ? 0.03 + index * 0.012 : 0} />
      ))}
      {lab.placed.filter((part) => getComponent(part.specId)?.mount === "duct").map((part, index) => (
        <mesh key={part.uid} position={[-0.14 + index * 0.012, 0.3, 0.05]}>
          <boxGeometry args={[0.006, 0.004, 0.16]} />
          <meshStandardMaterial color={conductorHex(part.colorCode)} />
        </mesh>
      ))}
    </group>
  );
}

function CabinetWall({ position, size, opacity }: { position: [number, number, number]; size: [number, number, number]; opacity: number }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#314154" transparent opacity={opacity} />
    </mesh>
  );
}

function DinPart({ part, lift }: { part: PlacedPart; lift: number }) {
  const spec = getComponent(part.specId);
  const lab = useLab();
  if (!spec) return null;
  const width = spec.dimensionsMm.width / 1000;
  const height = spec.dimensionsMm.height / 1000;
  const depth = spec.dimensionsMm.length / 1000;
  const span = spanOf(spec);
  const x = -0.18 + (part.moduleIndex + span / 2) * 0.009;
  const selected = lab.selectedUid === part.uid;
  return (
    <group position={[x, 0.059 + height / 2 + lift, 0.045 + depth / 2]}>
      <mesh
        onClick={(event) => {
          event.stopPropagation();
          lab.select(part.uid);
        }}
      >
        <boxGeometry args={[width * 0.92, height, depth]} />
        <meshStandardMaterial color={spec.color} emissive={selected ? "#f0b429" : "#000000"} emissiveIntensity={selected ? 0.35 : 0} />
      </mesh>
      <PartLabel text={spec.model.replace("NG-", "")} width={width} height={height} depth={depth} />
    </group>
  );
}

function DoorSensor({ part }: { part: PlacedPart }) {
  const spec = getComponent(part.specId);
  const lab = useLab();
  if (!spec) return null;
  const slot = spec.id.includes("2w") ? 0.08 : -0.08;
  const selected = lab.selectedUid === part.uid;
  return (
    <mesh
      position={[-0.2 + slot, 0.05, 0.012]}
      onClick={(event) => {
        event.stopPropagation();
        lab.select(part.uid);
      }}
    >
      <cylinderGeometry args={[0.01, 0.01, 0.055, 16]} />
      <meshStandardMaterial color={spec.color} emissive={selected ? "#f0b429" : "#000000"} emissiveIntensity={selected ? 0.4 : 0} />
    </mesh>
  );
}

function PartLabel({ text, width, height, depth }: { text: string; width: number; height: number; depth: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 96;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.fillStyle = "#10161c";
    context.fillRect(0, 0, 256, 96);
    context.fillStyle = "#f0b429";
    context.fillRect(0, 0, 12, 96);
    context.fillStyle = "#f4f7fb";
    context.font = "600 30px Segoe UI, sans-serif";
    context.fillText(text.slice(0, 16), 24, 58);
    const map = new THREE.CanvasTexture(canvas);
    map.needsUpdate = true;
    return map;
  }, [text]);

  useEffect(() => () => texture?.dispose(), [texture]);
  if (!texture) return null;
  return (
    <mesh position={[0, height * 0.18, depth / 2 + 0.001]}>
      <planeGeometry args={[Math.min(width * 0.86, 0.05), Math.min(height * 0.22, 0.018)]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

function conductorHex(code: string | undefined): string {
  if (code === "BU") return "#2f6fdb";
  if (code === "BK") return "#d7dde3";
  if (code === "GNYE") return "#c6b000";
  if (code === "GY") return "#8b9096";
  return "#8a5a32";
}
