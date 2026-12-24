"use client";

import { useState } from "react";
import { quietButton } from "@/components/ui";

const blank = {
  issuer: "",
  role: "",
  unit: "",
  person: "",
  cnp: "",
  from: "",
  to: "",
  norm: "întreagă",
  job: "COR 741307 – Electrician de întreținere și reparații",
  site: "",
  purpose: "actualizarea dosarului profesional",
  date: "",
  contact: "",
};

export default function CertificatePage() {
  const [form, setForm] = useState(blank);
  const set = (key: keyof typeof blank, value: string) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <div className="space-y-4">
      <header className="no-print">
        <p className="text-xs font-bold tracking-[0.16em] text-ice">ȘABLON</p>
        <h1 className="text-2xl font-black">Adeverință de practică</h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Completează doar fapte care se pot arăta în acte, pontaj sau fișa postului. Aplicația nu semnează, nu ștampilează și nu atestă echivalarea către DSB.
          Pentru o depunere oficială, varianta în altă limbă trece printr-un traducător autorizat.
        </p>
      </header>
      <form className="no-print grid gap-2 sm:grid-cols-2">
        <Field label="Emitent" value={form.issuer} onChange={(value) => set("issuer", value)} />
        <Field label="Funcție emitent" value={form.role} onChange={(value) => set("role", value)} />
        <Field label="Unitate" value={form.unit} onChange={(value) => set("unit", value)} />
        <Field label="Titular" value={form.person} onChange={(value) => set("person", value)} />
        <Field label="CNP, doar dacă actul îl cere" value={form.cnp} onChange={(value) => set("cnp", value)} />
        <Field label="Funcție / cod" value={form.job} onChange={(value) => set("job", value)} />
        <Field label="De la" value={form.from} onChange={(value) => set("from", value)} />
        <Field label="Până la" value={form.to} onChange={(value) => set("to", value)} />
        <Field label="Normă" value={form.norm} onChange={(value) => set("norm", value)} />
        <Field label="Punct de lucru, dacă există" value={form.site} onChange={(value) => set("site", value)} />
        <Field label="Scop" value={form.purpose} onChange={(value) => set("purpose", value)} />
        <Field label="Data" value={form.date} onChange={(value) => set("date", value)} />
        <Field label="Contact emitent" value={form.contact} onChange={(value) => set("contact", value)} />
      </form>
      <button type="button" className={`${quietButton} no-print`} onClick={() => window.print()}>Tipărește</button>

      <article className="rounded-2xl border border-line bg-white p-6 text-sm leading-7 text-slate-900">
        <h2 className="text-center text-lg font-black">ADEVERINȚĂ DE PRACTICĂ ȘI ACTIVITATE TEHNICĂ</h2>
        <p className="mt-4">
          Subsemnata/ul {show(form.issuer)}, în calitate de {show(form.role)}, la {show(form.unit)}, adeveresc prin prezenta că domnul {show(form.person)}, CNP {show(form.cnp)}, și-a desfășurat activitatea în perioada {show(form.from)} – {show(form.to)}, cu normă {show(form.norm)}, pe funcția/codul {show(form.job)}.
        </p>
        {form.site ? <p className="mt-3">În această perioadă, activitatea operativă s-a desfășurat la punctul de lucru / unitatea beneficiară {form.site}, în baza cadrului contractual/administrativ aplicabil.</p> : null}
        <p className="mt-3">Principalele atribuții și activități tehnice desfășurate au inclus:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Verificări și intervenții de mentenanță preventivă și corectivă pe instalații electrice de joasă tensiune și circuite de comandă, în limitele competențelor și instruirilor primite.</li>
          <li>Citirea schemelor electrice, identificarea componentelor din tablouri și verificarea etichetării.</li>
          <li>Măsurători de bază, cu respectarea procedurilor de siguranță și izolare a energiei.</li>
          <li>Colaborare la depanarea echipamentelor, înlocuirea subansamblelor și consemnarea lucrărilor efectuate.</li>
        </ul>
        <p className="mt-3">Prezenta adeverință se eliberează la cererea titularului pentru a-i servi la {show(form.purpose)}.</p>
        <p className="mt-6">Data: {show(form.date)}</p>
        <p>Semnătură și ștampilă: ______________________</p>
        <p>Contact emitent: {show(form.contact)}</p>
      </article>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="text-xs font-semibold text-slate-400">
      {label}
      <input className="mt-1 min-h-12 w-full rounded-xl border border-line bg-ink px-3 text-sm text-slate-100" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function show(value: string): string {
  return value.trim() || "[de completat din acte]";
}
