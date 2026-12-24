import type { AgentId, TutorSceneState } from "./types";

export interface ToolSchema {
  name: string;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, { type: string; description: string; enum?: string[] }>;
    required: string[];
    additionalProperties: false;
  };
  agents: AgentId[];
}

export const agentTools: ToolSchema[] = [
  {
    name: "read_lab_state",
    description: "Citește tensiunile, starea LOTO și defectele injectate în scena curentă.",
    parameters: { type: "object", properties: {}, required: [], additionalProperties: false },
    agents: ["safety", "diagnostics", "schematic"],
  },
  {
    name: "check_loto",
    description: "Spune dacă o acțiune este permisă în procedura simulatorului.",
    parameters: {
      type: "object",
      properties: {
        action: {
          type: "string",
          description: "Acțiunea cerută de utilizator.",
          enum: ["measure_power", "measure_control", "continuity", "disassemble", "open_door"],
        },
      },
      required: ["action"],
      additionalProperties: false,
    },
    agents: ["safety", "diagnostics"],
  },
  {
    name: "explain_term",
    description: "Traduce un simbol, un cod de culoare sau un termen de aparat.",
    parameters: {
      type: "object",
      properties: {
        term: { type: "string", description: "Termenul, de exemplu PNP, A1, GNYE, DI0, LOTO." },
      },
      required: ["term"],
      additionalProperties: false,
    },
    agents: ["schematic", "career", "diagnostics"],
  },
  {
    name: "draft_practice_note",
    description: "Construiește un schelet de notiță de practică, cu câmpuri goale pentru faptele reale.",
    parameters: {
      type: "object",
      properties: {
        task: { type: "string", description: "Sarcina descrisă de utilizator, fără completează date lipsă." },
      },
      required: ["task"],
      additionalProperties: false,
    },
    agents: ["career"],
  },
];

const glossary: Record<string, string> = {
  pnp: "PNP, 3 fire: BN +24 V, BU 0 V, BK sourcă spre plus când ținta este prezentă. NO: normally open.",
  npn: "NPN, 3 fire: BN +24 V, BU 0 V, BK scurge spre 0 V când ținta este prezentă. Pe o intrare sourcing, borna coboară.",
  "2 fire": "Senzor în serie cu intrarea. În repaus rămâne un curent de fugă (leakage). Poate produce tensiune reziduală.",
  "2-wire": "Senzor în serie cu intrarea. În repaus rămâne un curent de fugă (leakage). Poate produce tensiune reziduală.",
  bn: "BN, brown / brun: de obicei +24 V la senzor. Confirmă în legendă.",
  bu: "BU, blue / blå: de obicei 0 V sau neutru. La senzorul cu 2 fire este unul dintre cele două fire, nu automat minusul.",
  bk: "BK, black / svart: de obicei ieșirea senzorului cu 3 fire.",
  gnye: "GNYE, green-yellow / gul-grønn: doar PE. Nu se folosește ca semnal.",
  a1: "A1 și A2 sunt capetele bobinei contactorului. La 24 V DC, polaritatea cerută de producător contează.",
  loto: "Lockout/tagout: oprește, separă, blochează, etichetează, verifică absența tensiunii. NO: fravær av spenning.",
  di0: "DI0 în acest laborator este intrarea sinking pentru senzorul PNP.",
  mcb: "MCB: siguranță automată pentru suprasarcină și scurtcircuit. Nu este, singură, dovada de separare pentru LOTO.",
  vfd: "VFD / frekvensomformer: convertizor de frecvență. Alarma se citește din manualul modelului, nu dintr-un cod universal.",
  plc: "PLC / PLS: automat programabil. LED-ul de intrare arată nivelul electric, iar adresa trebuie să corespundă etichetei.",
};

export interface ToolResult {
  name: string;
  result: unknown;
}

export function runTool(name: string, args: Record<string, string>, scene: TutorSceneState): ToolResult {
  switch (name) {
    case "read_lab_state":
      return { name, result: scene };
    case "check_loto":
      return { name, result: lotoDecision(args.action ?? "measure_control", scene) };
    case "explain_term":
      return { name, result: explainTerm(args.term ?? "") };
    case "draft_practice_note":
      return { name, result: draftNote(args.task ?? "") };
    default:
      return { name, result: { error: "Unealtă necunoscută." } };
  }
}

export function toolsFor(agent: AgentId): ToolSchema[] {
  return agentTools.filter((tool) => tool.agents.includes(agent));
}

function lotoDecision(action: string, scene: TutorSceneState) {
  const proven = scene.isolated && scene.voltageVerifiedAbsent;
  if ((action === "disassemble" || action === "open_door" || action === "continuity") && !proven) {
    return { allowed: false, messageRo: "Acțiunea rămâne blocată până când energia este separată și absența tensiunii este confirmată." };
  }
  if (action === "measure_power" && scene.acLive && scene.procedureMode === "strict") {
    return { allowed: false, messageRo: "Forța este prezentă. Modul strict nu pune sondele pe L1-L2-L3." };
  }
  return { allowed: true, messageRo: "Simulatorul permite acțiunea. Pe o instalație reală, decizia rămâne la procedura locului." };
}

function explainTerm(term: string): { term: string; explanationRo: string } {
  const key = term.trim().toLowerCase();
  const known = Object.entries(glossary).find(([entry]) => key.includes(entry));
  return {
    term,
    explanationRo: known?.[1] ?? "Termenul nu este în glosarul de laborator. Descrie borna sau simbolul și îl leg de schemă, fără să inventez un datasheet.",
  };
}

function draftNote(task: string): { templateRo: string } {
  const safeTask = task.trim() || "[completează sarcina reală]";
  return {
    templateRo: [
      `Sarcină: ${safeTask}`,
      "Instalație: [completează doar ce poți arăta din documente]",
      "Izolare: [metoda reală folosită]",
      "Măsură: [punctele sondelor și instrumentul]",
      "Rezultat: [valoarea citită]",
      "Ce rămâne de verificat: [o singură întrebare]",
    ].join("\n"),
  };
}
