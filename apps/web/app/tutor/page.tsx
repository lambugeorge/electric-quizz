"use client";

import { agentOrder, agentPrompts, type AgentId, type TutorTurn } from "@nordicgrid/agents";
import { useState } from "react";
import { useLab } from "@/components/LabProvider";
import { quietButton, solidButton } from "@/components/ui";
import { toTutorScene } from "@/lib/scene";

export default function TutorPage() {
  const lab = useLab();
  const [agent, setAgent] = useState<AgentId>("diagnostics");
  const [message, setMessage] = useState("");
  const [turns, setTurns] = useState<TutorTurn[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ask = async () => {
    const text = message.trim();
    if (!text || pending) return;
    const history = turns;
    setTurns((current) => [...current, { role: "user", content: text }]);
    setMessage("");
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent, message: text, history, scene: toTutorScene(lab.input, lab.snapshot) }),
      });
      if (!response.ok || !response.body) throw new Error("Tutorul nu a răspuns.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let answer = "";
      setTurns((current) => [...current, { role: "assistant", content: "" }]);
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";
        for (const event of events) {
          const line = event.split("\n").find((item) => item.startsWith("data:"));
          if (!line) continue;
          const payload = JSON.parse(line.slice(5).trim()) as { text?: string; done?: boolean };
          if (payload.text) {
            answer += payload.text;
            const next = answer;
            setTurns((current) => {
              const copy = [...current];
              copy[copy.length - 1] = { role: "assistant", content: next };
              return copy;
            });
          }
        }
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Eroare de rețea.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-4">
      <header>
        <p className="text-xs font-bold tracking-[0.16em] text-ice">TUTOR</p>
        <h1 className="text-2xl font-black">Patru roluri, aceeași scenă</h1>
        <p className="mt-1 text-sm text-slate-300">
          Răspunsul folosește starea laboratorului. Fără cheie externă, rulează tutorul local. Nu promite echivalare DSB.
        </p>
      </header>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {agentOrder.map((id) => (
          <button key={id} type="button" className={agent === id ? solidButton : quietButton} onClick={() => { setAgent(id); setTurns([]); }}>
            {agentPrompts[id].titleRo}
          </button>
        ))}
      </div>
      <section className="min-h-48 space-y-3 rounded-2xl border border-line bg-panel p-4">
        {turns.length === 0 ? <p className="text-sm text-slate-400">Întreabă despre măsurătoarea de pe ecran, nu despre o instalație reală aflată sub tensiune.</p> : null}
        {turns.map((turn, index) => (
          <p key={`${turn.role}-${index}`} className={`whitespace-pre-wrap text-sm leading-6 ${turn.role === "user" ? "text-amber-100" : "text-slate-100"}`}>
            <span className="mr-2 font-bold">{turn.role === "user" ? "Tu" : agentPrompts[agent].titleRo}</span>
            {turn.content}
          </p>
        ))}
      </section>
      <label className="block text-xs font-semibold text-slate-400">
        Mesaj
        <textarea
          className="mt-1 min-h-24 w-full rounded-xl border border-line bg-ink p-3 text-sm text-slate-100"
          value={message}
          maxLength={2000}
          onChange={(event) => setMessage(event.target.value)}
        />
      </label>
      <button type="button" className={solidButton} disabled={pending} onClick={() => void ask()}>
        {pending ? "Răspunde…" : "Trimite"}
      </button>
      {error ? <p className="text-sm text-red-200">{error}</p> : null}
    </div>
  );
}
