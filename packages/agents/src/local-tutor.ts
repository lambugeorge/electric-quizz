import { agentPrompts } from "./prompts";
import { runTool, type ToolResult } from "./tools";
import type { AgentId, TutorSceneState, TutorTurn } from "./types";

export interface LocalTutorInput {
  agent: AgentId;
  message: string;
  history: TutorTurn[];
  scene: TutorSceneState;
}

export function preflightTools(agent: AgentId, message: string, scene: TutorSceneState): ToolResult[] {
  const text = message.toLowerCase();
  const calls: ToolResult[] = [runTool("read_lab_state", {}, scene)];
  if (agent === "safety" || /demont|deschid|continuit|loto|forță|forta|400|230/.test(text)) {
    const action = /demont|deschid/.test(text) ? "disassemble" : /continuit/.test(text) ? "continuity" : /400|230|forță|forta|l1/.test(text) ? "measure_power" : "measure_control";
    calls.push(runTool("check_loto", { action }, scene));
  }
  if (agent === "schematic" || agent === "career") {
    const term = /pnp|npn|2 fire|2-wire|gnye|loto|a1|di0|vfd|plc|mcb|bn|bk|bu/.exec(text)?.[0] ?? "PLC";
    calls.push(runTool("explain_term", { term }, scene));
  }
  if (agent === "career") calls.push(runTool("draft_practice_note", { task: message }, scene));
  return calls;
}

export function localTutorReply(input: LocalTutorInput): string {
  const priorUserTurns = input.history.filter((turn) => turn.role === "user").length;
  const scene = input.scene;
  const text = input.message.toLowerCase();
  if (input.agent === "safety") return safetyReply(text, scene);
  if (input.agent === "diagnostics") return diagnosticsReply(text, scene, priorUserTurns);
  if (input.agent === "schematic") return schematicReply(text);
  return careerReply(input.message, scene);
}

function safetyReply(text: string, scene: TutorSceneState): string {
  const wantsWork = /demont|deschid|continuit|ating|cabl/.test(text);
  if (wantsWork && (!scene.isolated || !scene.voltageVerifiedAbsent)) {
    return "Nu continui demontarea sau continuitatea. Mai întâi oprești, separi, blochezi și verifici absența tensiunii (verify absence of voltage / fravær av spenning). În simulator, aplică LOTO și citește 0 V pe forță înainte să confirmi.";
  }
  if (scene.acLive) {
    return "Forța este încă prezentă în model: între faze sunt 400 V AC, iar față de N sau PE sunt 230 V AC. Modul strict nu îți dă citirea până nu separi energia. Ce punct ai separat, fizic, în scenariu?";
  }
  if (!scene.voltageVerifiedAbsent) {
    return "Separatorul pare deschis, dar absența tensiunii nu este încă confirmată. Măsoară L1-L2, L1-N și L1-PE, apoi abia bifezi verificarea. Ce pereche măsori prima?";
  }
  return "Izolarea și verificarea sunt bifate în simulator. Poți trece la observare. Pe o instalație reală, lacătul, eticheta și proba de absență rămân obligatorii chiar dacă modelul arată 0 V.";
}

function diagnosticsReply(_text: string, scene: TutorSceneState, priorUserTurns: number): string {
  const bkOpen = scene.faultSummariesRo.some((line) => /pnp bk/i.test(line));
  const residual = scene.faultSummariesRo.some((line) => /2 fire|fugă/i.test(line));
  const welded = scene.faultSummariesRo.some((line) => /sudat/i.test(line));
  const controlDead = scene.bus24 < 5;
  if (priorUserTurns === 0) {
    if (bkOpen) return "Înainte de cauză: ce tensiune ai între BK și 0 V, și ce tensiune ai între DI0 și 0 V? Cele două numere separă senzorul de fir.";
    if (residual) return "Senzorul cu 2 fire este în repaus. Ce tensiune citești pe DI1 față de 0 V și care este pragul de ON al intrării?";
    if (welded) return "Ai apăsat stop. Bobina mai are tensiune pe A1-A2, sau a căzut, în timp ce lampa a rămas aprinsă?";
    if (controlDead) return "Bus-ul de 24 V este jos. Măsori înainte de MCB-ul de comandă sau după el?";
    return "Spune-mi doar perechea de sonde și valoarea. De exemplu: DI0 față de 0 V. Nu sărim direct la piesa de schimb.";
  }
  if (bkOpen) {
    return `Pe model, BK are ${scene.pnpBk.toFixed(1)} V față de 0 V, iar DI0 are ${scene.di0.toFixed(1)} V, deci ${scene.di0State}. Diferența indică firul negru deschis, nu un PLC ars. Ca să infirmi: refaci doar firul BK și DI0 trebuie să urce lângă BK.`;
  }
  if (residual) {
    return `DI1 are ${scene.di1.toFixed(1)} V cu ținta absentă, stare ${scene.di1State}. La un senzor cu 2 fire, curentul de fugă pe o intrare sensibilă produce exact acest ON fals. Infirmi dacă, cu senzorul deconectat și intrarea trasă corect la 0 V, LED-ul se stinge.`;
  }
  if (welded) {
    return `A1-A2 are ${scene.coilVoltage.toFixed(1)} V, iar lampa are ${scene.loadVoltage.toFixed(1)} V. Bobina a eliberat, contactul nu. Asta este comportamentul unui contact sudat. Infirmi doar dacă, cu bobina la 0 V, se stinge și lampa.`;
  }
  if (controlDead) {
    return `Bus-ul are ${scene.bus24.toFixed(1)} V. Dacă în amonte mai ai 24 V și în aval nu, MCB-ul de comandă este deschis. Ce vezi pe manetă?`;
  }
  if (scene.targetNpn) {
    return `DI2, intrarea sourcing, are ${scene.di2.toFixed(1)} V. La NPN activ borna coboară; la NPN în repaus rămâne sus. Valorile tale se potrivesc cu ${scene.di2 < 5 ? "țintă prezentă" : "țintă absentă sau fir BK deschis"}.`;
  }
  return `DI0 este ${scene.di0.toFixed(1)} V (${scene.di0State}), DI1 este ${scene.di1.toFixed(1)} V, bus-ul este ${scene.bus24.toFixed(1)} V. Alege perechea care s-a schimbat față de ultima măsurătoare sănătoasă.`;
}

function schematicReply(text: string): string {
  const explained = runTool("explain_term", { term: text }, emptyScene());
  const body = (explained.result as { explanationRo: string }).explanationRo;
  if (/contactor|a1|bobin/.test(text)) {
    return `${body} În catalogul didactic, contactorul de 9 A ocupă 45 mm pe șină și are auxiliar ND 13/14 pentru automenținere. Echivalența reală se verifică la curentul AC-3 și la tensiunea bobinei, nu la lățime.`;
  }
  if (/born|terminal|etichet/.test(text)) {
    return "Borna de 2,5 mm² are etaj de câmp și etaj intern. Eticheta de pe bornă trebuie să coincidă cu eticheta din schemă; altfel măsurătoarea corectă ajunge pe firul greșit. Ce cod de bornă ai în față?";
  }
  return `${body} Spune-mi codul bornei dacă vrei pinout-ul exact din piesa selectată.`;
}

function careerReply(message: string, scene: TutorSceneState): string {
  const note = runTool("draft_practice_note", { task: message }, scene).result as { templateRo: string };
  return `Notița rămâne a ta; nu completez eu perioada, angajatorul sau competențele.\n${note.templateRo}\nTermeni pentru dosar: măsurătoare = measurement = måling; izolare = isolation / lockout = frakobling og låsing. NordicGrid nu echivalează o autorizație DSB și nu înlocuiește sursa oficială.`;
}

function emptyScene(): TutorSceneState {
  return {
    isolated: false,
    voltageVerifiedAbsent: false,
    procedureMode: "strict",
    targetPnp: false,
    targetNpn: false,
    target2w: false,
    di0: 0,
    di1: 0,
    di2: 0,
    pnpBk: 0,
    di0State: "OFF",
    di1State: "OFF",
    di2State: "OFF",
    coilVoltage: 0,
    loadVoltage: 0,
    hold: false,
    bus24: 0,
    acLive: false,
    faultSummariesRo: [],
  };
}

export function agentTitle(agent: AgentId): string {
  return agentPrompts[agent].titleRo;
}
