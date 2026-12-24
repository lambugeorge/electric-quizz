import { roadmap, stages } from "@/lib/training";

export default function PlanPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-bold tracking-[0.16em] text-ice">S1–S10</p>
        <h1 className="text-2xl font-black">Roadmap de lansare pe mobil</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
          MVP-ul din săptămânile 1–6 este laboratorul pe care îl ai deschis: catalog validat, simulator, tablou procedural, schemă, quiz și tutor local.
          Săptămânile 7–10 sunt verificarea cu un electrician, cache-ul de teren și publicarea, fără promisiunea unui gemene digital al tuturor pieselor de pe internet.
        </p>
      </header>
      <ol className="space-y-3">
        {roadmap.map((item) => (
          <li key={item.week} className="rounded-2xl border border-line bg-panel p-4">
            <p className="font-mono text-sm font-black text-amber-400">{item.week}</p>
            <h2 className="text-lg font-black">{item.title}</h2>
            <p className="mt-1 text-sm leading-6 text-slate-300">{item.detail}</p>
          </li>
        ))}
      </ol>
      <section className="rounded-2xl border border-line p-4">
        <h2 className="font-black">Ce rămâne în afara MVP-ului</h2>
        <ul className="mt-2 space-y-1 text-sm text-slate-300">
          {stages.map((stage) => <li key={stage.id}>Etapa {stage.step}: {stage.title} rămâne conținut verificabil, nu un curs complet de autorizare.</li>)}
          <li>Unity WebGL și VR stau într-un modul separat, pe aceleași JSON/glTF.</li>
          <li>Contul, stocarea R2 și un model de limbaj cu cheie intră după ce textele sunt citite de un electrician.</li>
        </ul>
      </section>
    </div>
  );
}
