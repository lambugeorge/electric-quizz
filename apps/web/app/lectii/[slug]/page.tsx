import Link from "next/link";
import { notFound } from "next/navigation";
import { lessons } from "@/lib/lessons";

export function generateStaticParams() {
  return lessons.map((lesson) => ({ slug: lesson.slug }));
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = lessons.find((item) => item.slug === slug);
  if (!lesson) notFound();

  return (
    <article className="mx-auto max-w-3xl space-y-7">
      <Link href="/lectii" className="text-sm font-bold text-blue-700">← Toate lecțiile</Link>
      <header className="border-b border-slate-200 pb-6">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 font-mono font-black text-blue-700">{lesson.number}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">{lesson.minutes} minute</span>
        </div>
        <h1 className="mt-5 text-4xl font-black">{lesson.title}</h1>
        <p className="mt-3 leading-7 text-slate-600">{lesson.summary}</p>
      </header>
      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <h2 className="font-black text-blue-950">Obiective</h2>
        <ul className="mt-3 space-y-2 text-sm leading-6 text-blue-900">
          {lesson.objectives.map((objective) => <li key={objective}>✓ {objective}</li>)}
        </ul>
      </section>
      <div className="space-y-6">
        {lesson.sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-2xl font-black">{section.title}</h2>
            <p className="mt-3 leading-8 text-slate-700">{section.body}</p>
          </section>
        ))}
      </div>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-black text-amber-950">Siguranță</h2>
        <p className="mt-2 leading-7 text-amber-900">Materialul nu este o instrucțiune pentru lucru pe instalații alimentate. Respectă instruirea, riscurile evaluate, procedurile locale și calificarea necesară.</p>
      </section>
    </article>
  );
}
