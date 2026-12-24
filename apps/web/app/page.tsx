import Link from "next/link";

const modules = [
  { href: "/lectii", icon: "01", title: "Lecții", text: "Concepte clare despre curent, tensiune, rezistență, scheme și protecții.", tone: "bg-blue-50 text-blue-700" },
  { href: "/quiz", icon: "02", title: "Quizuri", text: "Teste scurte cu explicații după fiecare răspuns.", tone: "bg-amber-50 text-amber-700" },
  { href: "/calculatoare", icon: "03", title: "Calculatoare", text: "Curent, cădere de tensiune, secțiune orientativă și semnale analogice.", tone: "bg-violet-50 text-violet-700" },
  { href: "/resurse", icon: "04", title: "Resurse", text: "Standarde și biblioteci oficiale de referință.", tone: "bg-sky-50 text-sky-700" },
  { href: "/progres", icon: "05", title: "Progres", text: "Urmărește curriculumul și punctele de studiu.", tone: "bg-emerald-50 text-emerald-700" },
];

export default function HomePage() {
  return (
    <div className="space-y-7">
      <section className="rounded-3xl bg-blue-700 p-6 text-white sm:p-9">
        <p className="text-sm font-bold text-blue-100">CURS PRACTIC · NIVEL INCEPATOR</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-black leading-tight sm:text-5xl">Învață electricitatea pas cu pas.</h1>
        <p className="mt-4 max-w-2xl leading-7 text-blue-100">
          Lecții scurte, quizuri și exemple explicate simplu pentru bazele meseriei de electrician.
          Materialul este educațional și nu înlocuiește instruirea, procedurile locului sau calificarea legală.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/lectii" className="rounded-xl bg-white px-5 py-3 font-bold text-blue-700">Începe lecțiile</Link>
          <Link href="/quiz" className="rounded-xl border border-white/40 px-5 py-3 font-bold text-white">Ia un quiz</Link>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-black text-slate-900">Parcurge calea ta de studiu</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => (
            <Link key={module.href} href={module.href} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <span className={`grid h-11 w-11 place-items-center rounded-xl font-mono text-sm font-black ${module.tone}`}>{module.icon}</span>
              <h3 className="mt-5 text-xl font-black">{module.title}</h3>
              <p className="mt-2 leading-6 text-slate-600">{module.text}</p>
              <span className="mt-4 block text-sm font-bold text-blue-700">Deschide →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 md:grid-cols-[1fr_auto]">
        <div>
          <h2 className="text-lg font-black text-amber-950">Siguranță înainte de orice lucru</h2>
          <p className="mt-2 leading-6 text-amber-900">
            Nu lucra pe instalații în tensiune dacă nu ai calificarea și instruirea necesare. Respectă procedurile, autorizațiile și instrucțiunile fabricantului.
          </p>
        </div>
        <Link href="/lectii#siguranta" className="self-center rounded-xl bg-amber-900 px-4 py-3 text-center font-bold text-white">Lecție despre siguranță</Link>
      </section>
    </div>
  );
}
