"use client";

import { faultPresets } from "@nordicgrid/sim-engine";
import { MeterSheet } from "@/components/MeterSheet";
import { SchematicBoard } from "@/components/SchematicBoard";
import { useLab } from "@/components/LabProvider";
import { ghostChip, quietButton, solidButton } from "@/components/ui";

const guided = [
  {
    id: "separate",
    title: "Separă energia de forță",
    detail: "Aplică izolarea în simulator. Aici izolarea scoate forța și sursa de 24 V. Pe teren, verifici fiecare sursă separat.",
  },
  {
    id: "measure-force",
    title: "Măsoară L1–L2 după separare",
    detail: "Pune sonda roșie pe L1 și pe cea neagră pe L2. Citirea așteptată, cu separatorul deschis, este 0 V.",
  },
  {
    id: "prove",
    title: "Confirmă absența tensiunii",
    detail: "Bifează verificarea doar după ce modelul arată 0 V pe o pereche de forță.",
  },
  {
    id: "door",
    title: "Deschide ușa",
    detail: "Ușa rămâne blocată până când izolarea și proba de absență sunt notate.",
  },
  {
    id: "signal",
    title: "Verifică semnalul la intrare",
    detail: "Măsoară semnalul senzorului la borne și la intrarea programabilă; compară valorile cu schema și manualul.",
  },
];

export default function SchemaPage() {
  const lab = useLab();
  const activePreset = faultPresets.find((preset) => samePatch(lab.input, preset.patch))?.id ?? "";

  return (
    <div className="space-y-4">
      <header>
        <p className="text-xs font-bold tracking-[0.16em] text-ice">SCHEMĂ ȘI DEFECTE</p>
        <h1 className="text-2xl font-black">Comandă 24 V, forță și sonde</h1>
      </header>

      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat label="Bus 24 V" value={`${lab.snapshot.bus24.toFixed(1)} V`} />
        <Stat label="DI0" value={`${lab.snapshot.di0.toFixed(1)} · ${lab.snapshot.di0State}`} />
        <Stat label="Forță" value={lab.snapshot.acLive ? "400 V" : "0 V"} />
      </div>

      <SchematicBoard snapshot={lab.snapshot} faults={lab.snapshot.faults} />

      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={solidButton} onPointerDown={() => lab.pressStart(true)} onPointerUp={() => lab.pressStart(false)} onPointerLeave={() => lab.input.startHeld && lab.pressStart(false)}>
          Ține START
        </button>
        <button type="button" className={quietButton} onClick={() => lab.pressStop()}>STOP</button>
      </div>
      <p className="text-sm text-slate-300">
        Bobină {lab.snapshot.coilVoltage.toFixed(1)} V · lampă {lab.snapshot.loadVoltage.toFixed(1)} V · automenținere {lab.snapshot.hold ? "închisă" : "deschisă"}
      </p>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {faultPresets.map((preset) => (
          <button key={preset.id} type="button" className={activePreset === preset.id ? solidButton : ghostChip} onClick={() => lab.usePreset(preset.id)}>
            {preset.labelRo}
          </button>
        ))}
      </div>
      <p className="text-sm text-slate-400">{faultPresets.find((preset) => preset.id === activePreset)?.hintRo}</p>

      <div className="grid grid-cols-2 gap-2">
        <Toggle label="Senzor 2 fire activ" on={lab.input.target2w} onClick={() => lab.patchInput({ target2w: !lab.input.target2w })} />
        <Toggle
          label={lab.input.procedureMode === "strict" ? "Mod strict" : "Mod liber"}
          on={lab.input.procedureMode === "strict"}
          onClick={() => lab.patchInput({ procedureMode: lab.input.procedureMode === "strict" ? "free" : "strict" })}
        />
      </div>

      <section className="rounded-2xl border border-line bg-panel p-4">
        <h2 className="font-black">Pași ghidați</h2>
        <ol className="mt-3 space-y-3">
          {guided.map((step, index) => {
            const done = lab.progress.guided.includes(step.id);
            return (
              <li key={step.id} className="rounded-xl border border-line p-3">
                <p className="text-sm font-bold"><span className="mr-2 font-mono text-amber-400">{index + 1}</span>{step.title}</p>
                <p className="mt-1 text-sm text-slate-300">{step.detail}</p>
                <button
                  type="button"
                  className={`${done ? quietButton : solidButton} mt-2`}
                  onClick={() => runGuided(step.id, lab)}
                >
                  {done ? "Refă pasul" : "Fă pasul"}
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <MeterSheet />
      {lab.notice ? <p className="text-sm text-amber-100">{lab.notice}</p> : null}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-panel px-2 py-3">
      <p className="text-[10px] font-bold tracking-wide text-slate-400">{label}</p>
      <p className="font-mono text-sm font-black text-amber-400">{value}</p>
    </div>
  );
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" className={on ? solidButton : quietButton} onClick={onClick}>{label}</button>
  );
}

function samePatch(
  input: { target2w: boolean; faults: unknown[] },
  patch: { target2w: boolean; faults: unknown[] },
): boolean {
  return input.target2w === patch.target2w
    && JSON.stringify(input.faults) === JSON.stringify(patch.faults);
}

function runGuided(id: string, lab: ReturnType<typeof useLab>) {
  if (id === "separate") {
    lab.patchInput({ isolated: true });
    lab.setRed("L1");
    lab.setBlack("L2");
    lab.setMeterMode("voltage");
  }
  if (id === "measure-force") {
    lab.setRed("L1");
    lab.setBlack("L2");
    lab.setMeterMode("voltage");
    if (!lab.input.isolated) {
      lab.patchInput({ isolated: true });
    }
  }
  if (id === "prove") {
    lab.setRed("L1");
    lab.setBlack("L2");
    lab.setMeterMode("voltage");
    lab.confirmAbsence();
    if (lab.input.isolated && !lab.snapshot.acLive && lab.reading.domain === "ac" && lab.reading.volts === 0) lab.markGuided(id);
    return;
  }
  if (id === "door") {
    lab.requestDoor(true);
    if (lab.input.isolated && lab.input.voltageVerifiedAbsent) lab.markGuided(id);
    return;
  }
  if (id === "signal") {
    lab.setRed("PLC_DI1");
    lab.setBlack("GND");
    lab.setMeterMode("voltage");
  }
  lab.markGuided(id);
}
