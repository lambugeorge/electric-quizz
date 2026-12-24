import { careerBlocks, careerSources } from "@/lib/career";

export default function CareerPage() {
  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-bold tracking-[0.16em] text-ice">GHID DE ÎNCEPUT</p>
        <h1 className="text-2xl font-black">De la electrician de întreținere la automatizări</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
          Pagina asta completează laboratorul. Nivelul scris în standardul ocupației este EQF 3.
          Autorizațiile se verifică la ANC, ANRE și, pentru Norvegia, la DSB. Aplicația nu le emite.
        </p>
      </header>
      {careerBlocks.map((block) => (
        <article key={block.id} className="rounded-2xl border border-line bg-panel/80 p-4">
          <h2 className="text-lg font-black">{block.title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-300">{block.body}</p>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-100">
            {block.points.map((point) => <li key={point}>· {point}</li>)}
          </ul>
        </article>
      ))}
      <section className="rounded-2xl border border-line p-4">
        <h2 className="font-black">Unde verifici, nu de unde copiezi</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {careerSources.map((source) => (
            <li key={source.href}>
              <a className="text-ice underline-offset-2 hover:underline" href={source.href} target="_blank" rel="noreferrer">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
