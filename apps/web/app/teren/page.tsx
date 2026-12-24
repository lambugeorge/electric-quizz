"use client";

import { iecConductorColors, indicativeAmpacity, sizingDisclaimerRo, suggestSection, voltageDrop } from "@nordicgrid/catalog";
import { faultPresets } from "@nordicgrid/sim-engine";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLab } from "@/components/LabProvider";
import { quietButton, solidButton } from "@/components/ui";
import { lotoChecklist, quizQuestions } from "@/lib/training";

const challengeChoices = faultPresets.filter(
  (preset) => preset.id !== "healthy" && !/PNP|NPN/i.test(`${preset.id} ${preset.labelRo}`),
);

export default function TerenPage() {
  const lab = useLab();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(90);
  const [running, setRunning] = useState(false);
  const timer = useRef<number | null>(null);
  const [challengeId, setChallengeId] = useState(challengeChoices[0]?.id ?? "two-wire-residual");
  const [guess, setGuess] = useState<string | null>(null);
  const [lengthM, setLengthM] = useState(25);
  const [currentA, setCurrentA] = useState(8);
  const [section, setSection] = useState(1.5);
  const question = quizQuestions[index];
  const drop = useMemo(
    () => voltageDrop({ lengthM, sectionMm2: section, currentA, supplyV: 24 }),
    [lengthM, section, currentA],
  );
  const suggested = suggestSection(currentA);

  useEffect(() => () => {
    if (timer.current !== null) window.clearInterval(timer.current);
  }, []);

  const startChallenge = () => {
    if (timer.current !== null) window.clearInterval(timer.current);
    setSeconds(90);
    setGuess(null);
    setRunning(true);
    timer.current = window.setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          if (timer.current !== null) window.clearInterval(timer.current);
          timer.current = null;
          setRunning(false);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-bold tracking-[0.16em] text-ice">MOD TEREN</p>
        <h1 className="text-2xl font-black">Quiz, cronometru și fișă offline</h1>
        <p className="mt-1 text-sm text-slate-300">Scorul de mai jos măsoară antrenamentul. Nu este o certificare și nu echivalează o autorizație.</p>
      </header>

      {question ? (
        <section className="rounded-2xl border border-line bg-panel p-4">
          <p className="text-xs text-slate-400">{index + 1} / {quizQuestions.length} · {question.skill}</p>
          <h2 className="mt-1 text-lg font-black">{question.prompt}</h2>
          <div className="mt-3 grid gap-2">
            {question.choices.map((choice, choiceIndex) => {
              const answered = lab.progress.answered.includes(question.id);
              const correct = choiceIndex === question.answer;
              const show = picked === choiceIndex || (answered && correct);
              return (
                <button
                  key={choice}
                  type="button"
                  className={show && correct ? solidButton : quietButton}
                  onClick={() => {
                    if (lab.progress.answered.includes(question.id)) return;
                    setPicked(choiceIndex);
                    lab.recordAnswer(question.skill, question.id, choiceIndex === question.answer);
                  }}
                >
                  {choice}
                </button>
              );
            })}
          </div>
          {lab.progress.answered.includes(question.id) ? <p className="mt-3 text-sm leading-6 text-slate-200">{question.explanation}</p> : null}
          <button
            type="button"
            className={`${quietButton} mt-3`}
            onClick={() => {
              setPicked(null);
              setIndex((value) => (value + 1) % quizQuestions.length);
            }}
          >
            Următoarea întrebare
          </button>
        </section>
      ) : null}

      <section className="rounded-2xl border border-line bg-panel p-4">
        <div className="flex items-end justify-between">
          <h2 className="font-black">Depanare contra cronometru</h2>
          <p className="font-mono text-3xl font-black text-amber-400">{seconds}s</p>
        </div>
        <p className="mt-2 text-sm text-slate-300">Simptom: {challengeChoices.find((item) => item.id === challengeId)?.hintRo}</p>
        <div className="mt-3 grid gap-2">
          {challengeChoices.map((preset) => (
            <button key={preset.id} type="button" className={guess === preset.id ? solidButton : quietButton} onClick={() => setGuess(preset.id)}>
              {preset.labelRo}
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" className={solidButton} onClick={startChallenge}>{running ? "Repornește" : "Pornește"}</button>
          <button
            type="button"
            className={quietButton}
            onClick={() => {
              const correct = guess === challengeId;
              if (guess) lab.recordAnswer("plc_io", `challenge-${challengeId}-${guess}`, correct);
              if (timer.current !== null) window.clearInterval(timer.current);
              timer.current = null;
              setChallengeId(challengeChoices[Math.floor(Math.random() * challengeChoices.length)]?.id ?? challengeId);
              setGuess(null);
              setRunning(false);
              setSeconds(90);
            }}
          >
            Verifică și schimbă
          </button>
        </div>
        {guess ? <p className="mt-2 text-sm">{guess === challengeId ? "Cauza aleasă se potrivește cu scenariul." : "Nu este cauza din acest scenariu. Revino la sonde."}</p> : null}
      </section>

      <section className="rounded-2xl border border-line bg-panel p-4">
        <h2 className="font-black">Culori IEC, în laborator</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {iecConductorColors.map((color) => (
            <li key={color.code} className="flex items-center gap-3">
              <span className="h-4 w-4 rounded-sm border border-white/20" style={{ background: color.hex }} />
              <span className="font-mono text-amber-400">{color.code}</span>
              <span>{color.nameRo} / {color.nameEn} / {color.nameNo} — {color.typicalUseRo}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-line bg-panel p-4">
        <h2 className="font-black">Checklist LOTO, trei minute</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
          {lotoChecklist.map((item) => <li key={item}>{item}</li>)}
        </ol>
      </section>

      <section className="rounded-2xl border border-line bg-panel p-4">
        <h2 className="font-black">Secțiune orientativă</h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <NumberField label="Lungime m" value={lengthM} onChange={setLengthM} />
          <NumberField label="Curent A" value={currentA} onChange={setCurrentA} />
          <NumberField label="mm²" value={section} onChange={setSection} />
        </div>
        <p className="mt-3 font-mono text-sm text-amber-400">
          {drop.dropV.toFixed(2)} V · {drop.dropPercent.toFixed(1)}% · R {drop.resistanceOhm.toFixed(3)} Ω
        </p>
        <p className="mt-1 text-sm text-slate-300">
          Sugestie de tabel: {suggested ? `${suggested.sectionMm2} mm², ${suggested.ferruleRo}` : "peste rândurile din fișă"}.
        </p>
        <p className="mt-2 text-xs leading-5 text-slate-400">{sizingDisclaimerRo}</p>
        <ul className="mt-3 text-xs text-slate-400">
          {indicativeAmpacity.map((row) => (
            <li key={row.sectionMm2}>{row.sectionMm2} mm² → {row.amps} A, {row.ferruleRo}</li>
          ))}
        </ul>
      </section>

      <Link href="/adeverinta" className={`${quietButton} inline-flex items-center`}>Șablon de adeverință</Link>
    </div>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="text-xs font-semibold text-slate-400">
      {label}
      <input
        className="mt-1 min-h-12 w-full rounded-xl border border-line bg-ink px-2 font-mono text-sm text-slate-100"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(Number(event.target.value) || 0)}
      />
    </label>
  );
}
