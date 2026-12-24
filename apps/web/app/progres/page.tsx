import Link from "next/link";

export default function ProgresPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="font-bold text-blue-700">CURRICULUM</p>
        <h1 className="mt-2 text-3xl font-black">Planul de studiu</h1>
        <p className="mt-3 max-w-2xl leading-7 text-slate-600">Parcurge modulele în ordine și folosește quizurile pentru verificare.</p>
      </header>
      <section className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Module disponibile</p><p className="mt-2 text-4xl font-black text-blue-700">15</p></article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Întrebări disponibile</p><p className="mt-2 text-4xl font-black text-amber-600">48</p></article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Set quiz</p><p className="mt-2 text-xl font-black text-emerald-700">10 aleatorii</p></article>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-black">Ordinea recomandată</h2>
        <ol className="mt-4 space-y-3">
          {["Fundamente și circuite", "Instalații și protecții", "Motoare și automatizări", "Senzori, măsurare și siguranță", "Norme și documente"].map((step, index) => (
            <li key={step} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-blue-100 font-mono text-sm font-black text-blue-700">{index + 1}</span>
              <span className="font-bold text-slate-700">{step}</span>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex gap-3">
          <Link href="/lectii" className="rounded-xl bg-blue-700 px-4 py-3 font-bold text-white">Deschide lecțiile</Link>
          <Link href="/quiz" className="rounded-xl border border-slate-300 px-4 py-3 font-bold text-slate-700">Ia un quiz</Link>
        </div>
      </section>
    </div>
  );
}
