"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MeterSheet } from "@/components/MeterSheet";
import { SchematicBoard } from "@/components/SchematicBoard";
import { useLab } from "@/components/LabProvider";
import { quietButton, solidButton } from "@/components/ui";
import { shiftMissions } from "@/lib/shift";

export default function ShiftPage() {
  const lab = useLab();
  const [index, setIndex] = useState(() => {
    const firstOpen = shiftMissions.findIndex((mission) => !lab.progress.missions.includes(mission.id));
    return firstOpen === -1 ? 0 : firstOpen;
  });
  const [pick, setPick] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const mission = shiftMissions[index] ?? shiftMissions[0];
  const cleared = shiftMissions.filter((item) => lab.progress.missions.includes(item.id)).length;
  const done = lab.progress.missions.includes(mission.id);

  useEffect(() => {
    lab.startScenario(mission.id);
    setPick(null);
    setNote(null);
  }, [mission.id, lab.startScenario]);

  useEffect(() => {
    if (lab.progress.missions.includes(mission.id)) return;
    const won = (mission.goal === "absence" && lab.input.voltageVerifiedAbsent)
      || (mission.goal === "hold" && lab.snapshot.hold && !lab.input.startHeld)
      || (mission.goal === "stop" && lab.input.stopPressed && !lab.snapshot.hold && lab.snapshot.coilVoltage < 5);
    if (!won) return;
    lab.completeMission(mission.id, mission.skill);
    setNote(mission.success);
  }, [mission, lab.input, lab.snapshot, lab.progress.missions, lab.completeMission]);

  const submitDiagnosis = () => {
    if (!pick || !mission.answer) return;
    const correct = pick === mission.answer;
    if (!correct) {
      setNote("Nu este cauza din scenariu. Mai uită-te la tensiunea de pe ecran.");
      lab.recordAnswer(mission.skill, `${mission.id}-miss-${pick}`, false);
      return;
    }
    lab.completeMission(mission.id, mission.skill);
    setNote(mission.success);
  };

  return (
    <div className="space-y-4">
      <header>
        <p className="text-xs font-bold tracking-[0.16em] text-ice">TURA {mission.step} / 05</p>
        <h1 className="text-2xl font-black">{mission.title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">{mission.brief}</p>
        <p className="mt-2 font-mono text-sm text-amber-400">{cleared} / {shiftMissions.length} misiuni închise</p>
      </header>

      <div className="grid grid-cols-5 gap-1">
        {shiftMissions.map((item, itemIndex) => {
          const closed = lab.progress.missions.includes(item.id);
          const current = itemIndex === index;
          return (
            <button
              key={item.id}
              type="button"
              className={`min-h-10 rounded-lg border text-xs font-bold ${current ? "border-amber-400 text-amber-400" : "border-line text-slate-400"}`}
              onClick={() => setIndex(itemIndex)}
            >
              {closed ? "✓" : item.step}
            </button>
          );
        })}
      </div>

      {mission.goal === "absence" ? (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={lab.input.isolated ? solidButton : quietButton} onClick={() => lab.patchInput({ isolated: !lab.input.isolated })}>
            {lab.input.isolated ? "Energie separată" : "Separă energia"}
          </button>
          <button type="button" className={quietButton} onClick={() => { lab.setRed("L1"); lab.setBlack("L2"); lab.setMeterMode("voltage"); lab.confirmAbsence(); }}>
            Confirmă 0 V pe L1–L2
          </button>
        </div>
      ) : null}

      {mission.goal === "hold" || mission.goal === "stop" ? (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={solidButton} onPointerDown={() => lab.pressStart(true)} onPointerUp={() => lab.pressStart(false)} onPointerLeave={() => { if (lab.input.startHeld) lab.pressStart(false); }}>
            Ține START
          </button>
          <button type="button" className={quietButton} onClick={() => lab.pressStop()}>STOP</button>
        </div>
      ) : null}

      {mission.goal === "hold" || mission.goal === "stop" ? (
        <p className="text-sm text-slate-300">
          Bobină {lab.snapshot.coilVoltage.toFixed(1)} V · lampă {lab.snapshot.loadVoltage.toFixed(1)} V · automenținere {lab.snapshot.hold ? "închisă" : "deschisă"}
        </p>
      ) : null}

      {mission.goal === "diagnose" ? (
        <div className="grid gap-2">
          {mission.choices.map((choice) => (
            <button key={choice.id} type="button" className={pick === choice.id ? solidButton : quietButton} onClick={() => setPick(choice.id)}>
              {choice.label}
            </button>
          ))}
          <button type="button" className={solidButton} onClick={submitDiagnosis}>Verifică cauza</button>
        </div>
      ) : null}

      {note || done ? <p className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-sm text-amber-100">{note ?? mission.success}</p> : null}
      {lab.notice ? <p className="text-sm text-slate-300">{lab.notice}</p> : null}

      <SchematicBoard snapshot={lab.snapshot} faults={lab.snapshot.faults} />
      <MeterSheet />

      <div className="flex gap-2">
        <button type="button" className={quietButton} disabled={index === 0} onClick={() => setIndex((value) => Math.max(0, value - 1))}>Înapoi</button>
        {done && index < shiftMissions.length - 1 ? (
          <button type="button" className={solidButton} onClick={() => setIndex((value) => value + 1)}>Misiunea următoare</button>
        ) : null}
      </div>

      {cleared === shiftMissions.length ? (
        <section className="rounded-2xl border border-line bg-panel p-4">
          <h2 className="text-lg font-black">Tura este închisă</h2>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            Ai izolat, ai ținut contactorul, l-ai oprit și ai separat două defecte de semnal. Următorul pas este quiz-ul de teren, apoi tutorul, cu aceeași scenă.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/teren" className={solidButton}>Quiz de teren</Link>
            <Link href="/tutor" className={quietButton}>Întreabă tutorul</Link>
            <Link href="/cariera" className={quietButton}>Ghidul de carieră</Link>
            <Link href="/tablou" className={quietButton}>Tabloul 3D</Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}
