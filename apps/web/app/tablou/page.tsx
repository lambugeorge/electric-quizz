"use client";

import { getComponent, seedComponents } from "@nordicgrid/catalog";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useLab } from "@/components/LabProvider";
import { ghostChip, quietButton, solidButton } from "@/components/ui";
import { spanOf } from "@/lib/placement";

const CabinetCanvas = dynamic(() => import("@/components/CabinetCanvas"), {
  ssr: false,
  loading: () => (
    <div className="grid h-[46vh] min-h-72 place-items-center rounded-2xl border border-line bg-[#121920] text-sm text-slate-400">
      Se încarcă tabloul…
    </div>
  ),
});

const filters = [
  { id: "all", label: "Toate" },
  { id: "din", label: "Șină DIN" },
  { id: "door", label: "Ușă" },
  { id: "duct", label: "Canal" },
] as const;

export default function TablouPage() {
  const lab = useLab();
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const selected = lab.placed.find((part) => part.uid === lab.selectedUid);
  const spec = selected ? getComponent(selected.specId) : undefined;
  const parts = seedComponents.filter((part) => filter === "all" || part.mount === filter);

  const bom = useMemo(() => {
    const counts = new Map<string, number>();
    for (const part of lab.placed) counts.set(part.specId, (counts.get(part.specId) ?? 0) + 1);
    return [...counts.entries()].map(([id, qty]) => ({ spec: getComponent(id), qty })).filter((row) => row.spec);
  }, [lab.placed]);

  return (
    <div className="space-y-4">
      <header>
        <p className="text-xs font-bold tracking-[0.16em] text-ice">TABLOU 3D</p>
        <h1 className="text-2xl font-black">Șină DIN, piese și degajare</h1>
        <p className="mt-1 text-sm text-slate-300">
          Modelele sunt procedurale, cotate din catalog. Un glTF Draco/KTX2 intră doar din CDN-ul propriu, după validare.
        </p>
      </header>

      <div className="h-[46vh] min-h-72 overflow-hidden rounded-2xl border border-line">
        <CabinetCanvas />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button type="button" className={lab.exploded ? solidButton : quietButton} onClick={() => lab.setExploded(!lab.exploded)}>
          Vedere explodată
        </button>
        <button type="button" className={lab.xray ? solidButton : quietButton} onClick={() => lab.setXray(!lab.xray)}>
          Carcasă transparentă
        </button>
        <button type="button" className={lab.doorOpen ? solidButton : quietButton} onClick={() => lab.requestDoor(!lab.doorOpen)}>
          {lab.doorOpen ? "Închide ușa" : "Deschide ușa"}
        </button>
        <button type="button" className={lab.input.isolated ? solidButton : quietButton} onClick={() => lab.patchInput({ isolated: !lab.input.isolated })}>
          {lab.input.isolated ? "Energie separată" : "Separă energia"}
        </button>
      </div>
      {lab.notice ? <p className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-sm text-amber-100">{lab.notice}</p> : null}
      {lab.issues.map((issue) => (
        <p key={issue} className="rounded-xl border border-red-400/40 bg-red-400/10 px-3 py-2 text-sm text-red-100">{issue}</p>
      ))}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {filters.map((item) => (
          <button key={item.id} type="button" className={filter === item.id ? solidButton : ghostChip} onClick={() => setFilter(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {parts.map((part) => (
          <button key={part.id} type="button" className={`${quietButton} min-w-40`} onClick={() => lab.addPart(part.id, part.category === "Cable" ? "BN" : undefined)}>
            <span className="block text-xs text-amber-400">{part.category}</span>
            {part.nameRo}
            <span className="mt-1 block text-xs font-normal text-slate-400">{part.dimensionsMm.width} × {part.dimensionsMm.height} mm</span>
          </button>
        ))}
      </div>

      {spec && selected ? (
        <section className="rounded-2xl border border-line bg-panel p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-[0.14em] text-ice">{spec.nameEn}{spec.nameNo ? ` · ${spec.nameNo}` : ""}</p>
              <h2 className="text-lg font-black">{spec.nameRo}</h2>
              <p className="text-sm text-slate-300">{spec.model} · {spec.similarClass}</p>
            </div>
            <button type="button" className={quietButton} onClick={() => lab.removePart(selected.uid)}>Scoate</button>
          </div>
          <p className="mt-2 text-sm leading-6">{spec.teachingNotesRo}</p>
          <p className="mt-2 font-mono text-xs text-slate-400">
            L {spec.dimensionsMm.length} · l {spec.dimensionsMm.width} · H {spec.dimensionsMm.height} mm
            {spec.mount === "din" ? ` · ${spanOf(spec) * 9} mm pe șină` : ""}
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            {spec.pinout.map((pin) => (
              <li key={pin.id}><span className="font-mono text-amber-400">{pin.name}</span> — {pin.descriptionRo}</li>
            ))}
          </ul>
          {spec.mount === "din" ? (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" className={quietButton} onClick={() => lab.nudgePart(selected.uid, -1)}>Mută la stânga</button>
              <button type="button" className={quietButton} onClick={() => lab.nudgePart(selected.uid, 1)}>Mută la dreapta</button>
            </div>
          ) : null}
          {spec.category === "Cable" ? (
            <div className="mt-3 flex gap-2">
              {["BN", "BU", "BK", "GY", "GNYE"].map((code) => (
                <button key={code} type="button" className={selected.colorCode === code ? solidButton : ghostChip} onClick={() => lab.recolorPart(selected.uid, code)}>
                  {code}
                </button>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="rounded-2xl border border-line bg-panel/80 p-4">
        <h2 className="font-black">Listă de materiale</h2>
        {bom.length === 0 ? <p className="mt-2 text-sm text-slate-400">Nicio piesă montată. Șina TS35 este deja în scenă.</p> : (
          <ul className="mt-2 space-y-1 text-sm">
            {bom.map((row) => (
              <li key={row.spec?.id} className="flex justify-between gap-3">
                <span>{row.spec?.nameRo}</span>
                <span className="font-mono text-amber-400">×{row.qty}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
