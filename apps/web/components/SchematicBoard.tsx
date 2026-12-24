"use client";

import type { Fault, LabSnapshot } from "@nordicgrid/sim-engine";
import { useRef, useState } from "react";
import { quietButton } from "@/components/ui";

export function SchematicBoard({ snapshot, faults }: { snapshot: LabSnapshot; faults: Fault[] }) {
  const [scale, setScale] = useState(1);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const residual = faults.some((fault) => fault.type === "residual_voltage");

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-[#101820]">
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <p className="text-xs font-bold tracking-[0.14em] text-ice">SCHEMĂ DE ANTRENAMENT</p>
        <div className="flex gap-2">
          <button className={quietButton} type="button" onClick={() => setScale((value) => Math.max(0.7, value - 0.15))}>−</button>
          <button className={quietButton} type="button" onClick={() => setScale((value) => Math.min(2.4, value + 0.15))}>+</button>
        </div>
      </div>
      <svg
        viewBox="0 0 960 560"
        role="img"
        aria-label="Schemă sincronizată cu simulatorul"
        className="h-[48vh] w-full touch-none bg-[#0e141b]"
        onWheel={(event) => {
          event.preventDefault();
          setScale((value) => Math.min(2.4, Math.max(0.7, value + (event.deltaY < 0 ? 0.08 : -0.08))));
        }}
        onPointerDown={(event) => {
          drag.current = { x: event.clientX, y: event.clientY, ox: origin.x, oy: origin.y };
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          setOrigin({ x: drag.current.ox + event.clientX - drag.current.x, y: drag.current.oy + event.clientY - drag.current.y });
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
      >
        <g transform={`translate(${origin.x} ${origin.y}) scale(${scale})`}>
          <Wire d="M 70 90 H 250" voltage={snapshot.bus24} />
          <Wire d="M 250 90 H 880" voltage={snapshot.bus24} />
          <Wire d="M 150 90 V 210" voltage={snapshot.bus24} />
          <Wire d="M 150 300 V 470 H 70" voltage={0} />
          <Wire d="M 520 230 H 690" voltage={snapshot.di1} dashed={residual} />
          <Wire d="M 300 390 H 690" voltage={snapshot.di2} />
          <Wire d="M 250 90 V 500" voltage={snapshot.coilVoltage > 18 ? snapshot.bus24 : 0} />
          <Device x={40} y={50} w={90} h={80} title="PSU" detail="24 V" />
          <Device x={180} y={50} w={90} h={80} title="MCB" detail={snapshot.bus24 > 5 ? "închis" : "deschis"} />
          <Device x={90} y={200} w={120} h={110} title="Senzor" detail="semnal la intrare" />
          <Device x={400} y={150} w={130} h={90} title="DI0" detail={`${fmt(snapshot.di0)} ${snapshot.di0State}`} />
          <Device x={400} y={250} w={130} h={70} title="Senzor 2 fire" detail={`${fmt(snapshot.di1)} ${snapshot.di1State}`} />
          <Device x={90} y={350} w={120} h={80} title="Intrare PLC" detail={`DI2 ${fmt(snapshot.di2)}`} />
          <Device x={400} y={430} w={150} h={80} title="KM A1-A2" detail={`${fmt(snapshot.coilVoltage)} V`} />
          <Device x={620} y={430} w={150} h={80} title="Lampă ND" detail={snapshot.loadVoltage > 15 ? "aprinsă" : "stinsă"} />
          <text x="70" y="40" fill="#8fd0c6" fontSize="18">+24 V</text>
          <text x="70" y="500" fill="#8b97a6" fontSize="18">0 V</text>
        </g>
      </svg>
    </div>
  );
}

function Wire({ d, voltage, dashed = false }: { d: string; voltage: number; dashed?: boolean }) {
  const stroke = dashed ? "#e15b4a" : voltage > 15 ? "#f0b429" : voltage > 5 ? "#d98a3a" : "#5c6b7a";
  return <path d={d} fill="none" stroke={stroke} strokeWidth={dashed ? 5 : 3} strokeDasharray={dashed ? "8 6" : undefined} />;
}

function Device({ x, y, w, h, title, detail }: { x: number; y: number; w: number; h: number; title: string; detail: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill="#17202b" stroke="#2a3848" />
      <text x={x + 12} y={y + 28} fill="#f4f7fb" fontSize="18" fontWeight="700">{title}</text>
      <text x={x + 12} y={y + 54} fill="#f0b429" fontSize="16">{detail}</text>
    </g>
  );
}

function fmt(value: number): string {
  return `${value.toFixed(1)} V`;
}
