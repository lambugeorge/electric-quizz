import Link from "next/link";
import { lessons } from "@/lib/lessons";

export default function LectiiPage() {
  return (
    <div className="space-y-7">
      <header className="border-b border-slate-200 pb-6">
        <p className="text-sm font-bold text-blue-700">CURRICULUM</p>
        <h1 className="mt-2 text-4xl font-black">Electrician & automatizări</h1>
        <p className="mt-3 max-w-3xl leading-7 text-slate-600">
          Nouă module structurate cu obiective, explicații și contexte tehnice. Conținutul este educațional și nu înlocuiește standardele locale sau instruirea practică.
        </p>
      </header>
      <div className="grid gap-4 lg:grid-cols-2">
        {lessons.map((lesson) => (
          <Link key={lesson.slug} href={`/lectii/${lesson.slug}`} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md">
            <div className="flex items-start justify-between gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-50 font-mono font-black text-blue-700">{lesson.number}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">{lesson.minutes} min</span>
            </div>
            <h2 className="mt-5 text-xl font-black group-hover:text-blue-700">{lesson.title}</h2>
            <p className="mt-2 leading-6 text-slate-600">{lesson.summary}</p>
            <p className="mt-4 text-sm font-bold text-blue-700">Deschide lecția →</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
