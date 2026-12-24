"use client";

import { useMemo, useState } from "react";

type Tab = "current" | "drop" | "analog";

const number = (value: number) => Number.isFinite(value) ? value.toLocaleString("ro-RO", { maximumFractionDigits: 3 }) : "—";

export default function CalculatorsPage() {
  const [tab, setTab] = useState<Tab>("current");

  const [power, setPower] = useState("3000");
  const [voltage, setVoltage] = useState("230");
  const [pf, setPf] = useState("0.90");
  const [phase, setPhase] = useState<"1" | "3">("1");
  const [efficiency, setEfficiency] = useState("1");

  const [system, setSystem] = useState<"1" | "3">("1");
  const [length, setLength] = useState("30");
  const [current, setCurrent] = useState("20");
  const [dropVoltage, setDropVoltage] = useState("230");
  const [allowedDrop, setAllowedDrop] = useState("3");
  const [material, setMaterial] = useState<"cu" | "al">("cu");

  const [raw, setRaw] = useState("12");
  const [rawMin, setRawMin] = useState("0");
  const [rawMax, setRawMax] = useState(true);
  const [signalMax, setSignalMax] = useState("100");

  const currentResult = useMemo(() => {
    const p = Number(power);
    const u = Number(voltage);
    const cosPhi = Number(pf);
    const eta = Number(efficiency);
    if (p <= 0 || u <= 0 || cosPhi <= 0 || eta <= 0) return null;
    const i = phase === "1" ? p / (u * cosPhi * eta) : p / (Math.sqrt(3) * u * cosPhi * eta);
    return i;
  }, [power, voltage, pf, phase, efficiency]);

  const dropResult = useMemo(() => {
    const l = Number(length);
    const i = Number(current);
    const u = Number(dropVoltage);
    const limit = Number(allowedDrop);
    if (l <= 0 || i <= 0 || u <= 0 || limit <= 0) return null;
    const rho = material === "cu" ? 0.0175 : 0.0282;
    const allowedDropV = u * limit / 100;
    const factor = system === "1" ? 2 : Math.sqrt(3);
    const area = factor * rho * l * i / allowedDropV;
    const standardAreas = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95];
    const next = standardAreas.find((areaValue) => areaValue >= area) ?? null;
    return { area, next, allowedDropV };
  }, [length, current, dropVoltage, allowedDrop, material, system]);

  const analogResult = useMemo(() => {
    const y = Number(raw);
    const processMin = Number(rawMin);
    const processMax = Number(signalMax);
    const inputLow = rawMax ? 4 : 0;
    const inputHigh = rawMax ? 20 : 10;
    if (processMax <= processMin || inputHigh <= inputLow) return { percent: 0, output: 0 };
    const percent = Math.max(0, Math.min(1, (y - inputLow) / (inputHigh - inputLow)));
    const output = processMin + percent * (processMax - processMin);
    return { percent, output };
  }, [raw, rawMin, rawMax, signalMax]);

  return (
    <div className="space-y-6">
      <header>
        <p className="font-bold text-blue-700">LABORATOR DE CALCUL</p>
        <h1 className="mt-2 text-3xl font-black">Calculatoare pentru instalații</h1>
        <p className="mt-3 max-w-3xl leading-7 text-slate-600">
          Rezultatele sunt orientative pentru exerciții. Nu aleg secțiunea cablului numai din acest instrument:
          proiectarea reală depinde de standarde locale, metoda de instalare, temperatura, corecții, cădere de tensiune, putere de întrerupere, protecție și manualul echipamentului.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {([["current", "Curent consumator"], ["drop", "Cădere și secțiune"], ["analog", "4–20 mA / 0–10 V"]] as [Tab, string][]).map(([value, label]) => (
          <button key={value} type="button" onClick={() => setTab(value)} className={`rounded-xl border px-4 py-2 text-sm font-bold ${tab === value ? "border-blue-700 bg-blue-700 text-white" : "border-slate-300 bg-white"}`}>{label}</button>
        ))}
      </div>

      {tab === "current" && (
        <section className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2">
          <div className="grid gap-3">
            <Field label="Putere aparentă/consum P (W)" value={power} setValue={setPower} />
            <Field label="Tensiune (V)" value={voltage} setValue={setVoltage} />
            <Field label="Factor de putere" value={pf} setValue={setPf} />
            <Field label="Randament η (0–1)" value={efficiency} setValue={setEfficiency} />
            <div>
              <label className="text-sm font-bold">Sistem</label>
              <select value={phase} onChange={(event) => setPhase(event.target.value as "1" | "3")} className="mt-1 w-full rounded-xl border border-slate-300 p-3">
                <option value="1">Monofazat / DC</option>
                <option value="3">Trifazat</option>
              </select>
            </div>
          </div>
          <Result title="Curent estimat" value={currentResult === null ? "—" : `${number(currentResult)} A`}>
            <p>Monofazat: I = P / (U × cos φ × η). Trifazat: I = P / (√3 × ULL × cos φ × η).</p>
            <p>Introdu puterea mecanică P pentru motor și randamentul; pentru sarcini cu putere electrică W deja, η poate fi 1.</p>
          </Result>
        </section>
      )}

      {tab === "drop" && (
        <section className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2">
          <div className="grid gap-3">
            <div>
              <label className="text-sm font-bold">Sistem</label>
              <select value={system} onChange={(event) => setSystem(event.target.value as "1" | "3")} className="mt-1 w-full rounded-xl border border-slate-300 p-3">
                <option value="1">Monofazat / DC</option>
                <option value="3">Trifazat</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-bold">Material</label>
              <select value={material} onChange={(event) => setMaterial(event.target.value as "cu" | "al")} className="mt-1 w-full rounded-xl border border-slate-300 p-3">
                <option value="cu">Cu (ρ 0.0175 Ω·mm²/m)</option>
                <option value="al">Al (ρ 0.0282 Ω·mm²/m)</option>
              </select>
            </div>
            <Field label="Lungime o singură cale (m)" value={length} setValue={setLength} />
            <Field label="Curent (A)" value={current} setValue={setCurrent} />
            <Field label="Tensiune de referință (V)" value={dropVoltage} setValue={setDropVoltage} />
            <Field label="Cădere admisă pentru calcul (%)" value={allowedDrop} setValue={setAllowedDrop} />
          </div>
          {dropResult ? (
            <Result title="Secțiune minimă orientativă din cădere" value={`${number(dropResult.area)} mm²`}>
              <p>Următoarea secțiune standard din listă: <strong>{dropResult.next ? `${dropResult.next} mm²` : "nu este în listă"}</strong>.</p>
              <p>Căderea maximă: {number(dropResult.allowedDropV)} V.</p>
              <p className="font-bold text-red-700">Nu este dimensionarea cablului: verifică ampacitatea, metoda de instalare, temperaturile, factorii de corecție, protecția, tensiunea de cădere permisă și standardul aplicabil.</p>
            </Result>
          ) : <Result title="Secțiune minimă" value="—"><p>Completează toate valorile cu numere pozitive.</p></Result>}
        </section>
      )}

      {tab === "analog" && (
        <section className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2">
          <div className="grid gap-3">
            <div>
              <label className="text-sm font-bold">Tip semnal</label>
              <select value={rawMax ? "420" : "010"} onChange={(event) => {
                const is420 = event.target.value === "420";
                setRawMax(is420);
                setRaw(is420 ? "12" : "5");
              }} className="mt-1 w-full rounded-xl border border-slate-300 p-3">
                <option value="420">Curent 4–20 mA</option>
                <option value="010">Tensiune 0–10 V</option>
              </select>
            </div>
            {rawMax ? (
              <>
                <Field label="Semnal măsurat (mA)" value={raw} setValue={setRaw} />
                <Field label="Valoarea procesului la 4 mA" value={rawMin} setValue={setRawMin} />
                <Field label="Valoarea procesului la 20 mA" value={signalMax} setValue={setSignalMax} />
                <p className="text-xs text-slate-500">Pentru 4–20 mA, 4 mA corespunde minimului și 20 mA maximului.</p>
              </>
            ) : (
              <>
                <Field label="Semnal măsurat (V)" value={raw} setValue={setRaw} />
                <Field label="Valoarea procesului la 0 V" value={rawMin} setValue={setRawMin} />
                <Field label="Valoarea procesului la 10 V" value={signalMax} setValue={setSignalMax} />
              </>
            )}
          </div>
          <Result title="Valoare scalată" value={number(analogResult.output)}>
            <p>Poziție pe scară: {number(analogResult.percent * 100)}%.</p>
            <p>Model simplificat. Verifică offsetul, unitățile, limita intrării și configurarea PLC/HMI.</p>
          </Result>
        </section>
      )}
    </div>
  );
}

function Field({ label, value, setValue }: { label: string; value: string; setValue: (value: string) => void }) {
  return (
    <div>
      <label className="text-sm font-bold">{label}</label>
      <input value={value} onChange={(event) => setValue(event.target.value)} inputMode="decimal" className="mt-1 w-full rounded-xl border border-slate-300 p-3" />
    </div>
  );
}

function Result({ title, value, children }: { title: string; value: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-slate-950 p-5 text-white">
      <p className="text-sm font-bold text-slate-300">{title}</p>
      <p className="mt-3 text-4xl font-black text-amber-400">{value}</p>
      <div className="mt-4 space-y-2 text-sm leading-6 text-slate-300">{children}</div>
    </div>
  );
}
