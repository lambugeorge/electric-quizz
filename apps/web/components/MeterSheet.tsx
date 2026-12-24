"use client";

import { probePoints } from "@nordicgrid/sim-engine";
import { useLab } from "@/components/LabProvider";
import { quietButton, solidButton } from "@/components/ui";

export function MeterSheet() {
  const lab = useLab();
  const reading = lab.reading;
  const value = reading.blocked ? "—" : reading.domain === "continuity" ? (reading.beep ? "BEEP" : "OL") : reading.volts === null ? "—" : reading.volts.toFixed(1);

  return (
    <section className="rounded-t-3xl border border-line bg-panel/95 p-4 shadow-sheet">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-slate-400">MULTIMETRU</p>
          <p className="font-mono text-5xl font-black text-amber-400">{value}</p>
        </div>
        <p className="max-w-[14rem] text-right text-xs text-slate-300">{reading.domain === "ac" ? "V AC" : reading.domain === "continuity" ? "Ω" : "V DC"}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <ProbeSelect label="Sondă roșie" value={lab.red} onChange={lab.setRed} />
        <ProbeSelect label="Sondă neagră" value={lab.black} onChange={lab.setBlack} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" className={lab.meterMode === "voltage" ? solidButton : quietButton} onClick={() => lab.setMeterMode("voltage")}>Tensiune</button>
        <button type="button" className={lab.meterMode === "continuity" ? solidButton : quietButton} onClick={() => lab.setMeterMode("continuity")}>Continuitate</button>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-200">{reading.interpretationRo}</p>
      {reading.liveShockRisk ? <p className="mt-2 text-sm font-semibold text-red-300">Tensiune de forță prezentă în model.</p> : null}
    </section>
  );
}

function ProbeSelect({ label, value, onChange }: { label: string; value: string; onChange: (id: string) => void }) {
  return (
    <label className="text-xs font-semibold text-slate-400">
      {label}
      <select className="mt-1 min-h-12 w-full rounded-xl border border-line bg-ink px-2 text-sm text-slate-100" value={value} onChange={(event) => onChange(event.target.value)}>
        {probePoints.map((point) => (
          <option key={point.id} value={point.id}>{point.groupRo}: {point.labelRo}</option>
        ))}
      </select>
    </label>
  );
}
