import { solveMna, voltageBetween, type Branch } from "./mna";
import type { Fault, LabInput, LabSnapshot, PlcLevel, ProbePoint, ProbeReading } from "./types";

const PLC_ON_V = 15;
const PLC_OFF_V = 5;
const WIRE_OHMS = 0.2;
const CONTINUITY_MAX_OHMS = 5;
const PNP_INPUT_OHMS = 12000;
const TW_INPUT_OHMS = 6800;
const HEALTHY_LEAKAGE_MA = 0.7;

export const probePoints: ProbePoint[] = [
  { id: "BUS24", labelRo: "Bus +24 V", domain: "dc", groupRo: "Comandă" },
  { id: "GND", labelRo: "0 V", domain: "dc", groupRo: "Comandă" },
  { id: "PNP_BN", labelRo: "PNP maro (BN)", domain: "dc", groupRo: "Senzor PNP" },
  { id: "PNP_BU", labelRo: "PNP albastru (BU)", domain: "dc", groupRo: "Senzor PNP" },
  { id: "PNP_BK", labelRo: "PNP negru (BK)", domain: "dc", groupRo: "Senzor PNP" },
  { id: "PLC_DI0", labelRo: "PLC DI0", domain: "dc", groupRo: "PLC" },
  { id: "TW_B", labelRo: "Senzor 2 fire, spre PLC", domain: "dc", groupRo: "Senzor 2 fire" },
  { id: "PLC_DI1", labelRo: "PLC DI1", domain: "dc", groupRo: "PLC" },
  { id: "NPN_BK", labelRo: "NPN negru (BK)", domain: "dc", groupRo: "Senzor NPN" },
  { id: "PLC_DI2", labelRo: "PLC DI2", domain: "dc", groupRo: "PLC" },
  { id: "A1", labelRo: "Contactor A1", domain: "dc", groupRo: "Contactor" },
  { id: "A2", labelRo: "Contactor A2", domain: "dc", groupRo: "Contactor" },
  { id: "LOAD", labelRo: "Lampă pe contactul ND", domain: "dc", groupRo: "Contactor" },
  { id: "L1", labelRo: "L1", domain: "ac", groupRo: "Forță" },
  { id: "L2", labelRo: "L2", domain: "ac", groupRo: "Forță" },
  { id: "L3", labelRo: "L3", domain: "ac", groupRo: "Forță" },
  { id: "N", labelRo: "N", domain: "ac", groupRo: "Forță" },
  { id: "PE", labelRo: "PE", domain: "ac", groupRo: "Forță" },
];

const pointById = new Map(probePoints.map((point) => [point.id, point]));

export function simulate(input: LabInput): LabSnapshot {
  const open = new Set(
    input.faults.filter((fault): fault is Extract<Fault, { type: "open_conductor" }> => fault.type === "open_conductor").map((fault) => fault.conductorId),
  );
  const controlBlown = input.faults.some((fault) => fault.type === "blown_protection" && fault.deviceId === "mcb_control");
  const mainBlown = input.faults.some((fault) => fault.type === "blown_protection" && fault.deviceId === "mcb_main");
  const welded = input.faults.some((fault) => fault.type === "welded_contact" && fault.deviceId === "km1_no");
  const residual = input.faults.find((fault): fault is Extract<Fault, { type: "residual_voltage" }> => fault.type === "residual_voltage");
  const leakageMa = residual?.leakageMa ?? HEALTHY_LEAKAGE_MA;
  const controlDead = input.isolated || controlBlown;

  const branches: Branch[] = [];
  if (!input.isolated) {
    branches.push({ kind: "V", id: "psu", a: "PSU_P", b: "GND", volts: 24 });
    if (!controlBlown) branches.push({ kind: "R", id: "mcb_control", a: "PSU_P", b: "BUS24", ohms: 0.05 });
  }

  pushWire(branches, "w_pnp_bn", "BUS24", "PNP_BN", !open.has("pnp_bn"));
  pushWire(branches, "w_pnp_bu", "PNP_BU", "GND", !open.has("pnp_bu"));
  branches.push({ kind: "R", id: "pnp_idle", a: "PNP_BN", b: "PNP_BU", ohms: 2400 });
  if (input.targetPnp && !controlDead && !open.has("pnp_bn") && !open.has("pnp_bu")) {
    branches.push({ kind: "R", id: "pnp_on", a: "PNP_BN", b: "PNP_BK", ohms: 47 });
  }
  pushWire(branches, "w_pnp_bk", "PNP_BK", "PLC_DI0", !open.has("pnp_bk"));
  branches.push({ kind: "R", id: "plc_di0", a: "PLC_DI0", b: "GND", ohms: PNP_INPUT_OHMS });

  pushWire(branches, "w_npn_bn", "BUS24", "NPN_BN", !open.has("npn_bn"));
  pushWire(branches, "w_npn_bu", "NPN_BU", "GND", !open.has("npn_bu"));
  branches.push({ kind: "R", id: "npn_idle", a: "NPN_BN", b: "NPN_BU", ohms: 2400 });
  branches.push({ kind: "R", id: "plc_di2_pullup", a: "BUS24", b: "PLC_DI2", ohms: PNP_INPUT_OHMS });
  pushWire(branches, "w_npn_bk", "NPN_BK", "PLC_DI2", !open.has("npn_bk"));
  if (input.targetNpn && !controlDead && !open.has("npn_bn") && !open.has("npn_bu")) {
    branches.push({ kind: "R", id: "npn_on", a: "NPN_BK", b: "NPN_BU", ohms: 47 });
  }

  const sensorOffOhms = Math.max(50, 24 / (leakageMa / 1000) - TW_INPUT_OHMS);
  const sensorOhms = input.target2w ? 1500 : sensorOffOhms;
  if (!open.has("tw_series")) {
    branches.push({ kind: "R", id: "tw_feed", a: "BUS24", b: "TW_A", ohms: WIRE_OHMS });
    branches.push({ kind: "R", id: "tw_sensor", a: "TW_A", b: "TW_B", ohms: sensorOhms });
    branches.push({ kind: "R", id: "tw_to_plc", a: "TW_B", b: "PLC_DI1", ohms: WIRE_OHMS });
  }
  branches.push({ kind: "R", id: "plc_di1", a: "PLC_DI1", b: "GND", ohms: TW_INPUT_OHMS });

  const commandClosed = (input.startHeld || input.sealLatched) && !input.stopPressed && !open.has("coil_a1") && !controlDead;
  if (commandClosed) {
    branches.push({ kind: "R", id: "coil_feed", a: "BUS24", b: "A1", ohms: WIRE_OHMS });
    branches.push({ kind: "R", id: "coil", a: "A1", b: "A2", ohms: 720 });
    branches.push({ kind: "R", id: "coil_return", a: "A2", b: "GND", ohms: WIRE_OHMS });
  }

  const energized = solveMna(branches);
  const coilVoltage = Math.abs(voltageBetween(energized, "A1", "A2"));
  const hold = commandClosed && coilVoltage >= 18;
  if (welded || hold) {
    branches.push({ kind: "R", id: "km_contact", a: "BUS24", b: "LOAD", ohms: 0.05 });
    branches.push({ kind: "R", id: "lamp", a: "LOAD", b: "GND", ohms: 470 });
  }
  const voltages = welded || hold ? solveMna(branches) : energized;

  return {
    nodeVoltages: voltages,
    di0: voltages.PLC_DI0 ?? 0,
    di1: voltages.PLC_DI1 ?? 0,
    di2: voltages.PLC_DI2 ?? 0,
    di0State: plcLevel(voltages.PLC_DI0 ?? 0),
    di1State: plcLevel(voltages.PLC_DI1 ?? 0),
    di2State: plcLevel(voltages.PLC_DI2 ?? 0),
    coilVoltage: Math.abs(voltageBetween(voltages, "A1", "A2")),
    loadVoltage: voltages.LOAD ?? 0,
    hold,
    bus24: voltages.BUS24 ?? 0,
    acLive: !input.isolated && !mainBlown,
    faults: input.faults,
    faultSummariesRo: input.faults.map(faultSummary),
  };
}

export function measure(input: LabInput, snapshot: LabSnapshot, red: string, black: string, mode: "voltage" | "continuity"): ProbeReading {
  const redPoint = pointById.get(red);
  const blackPoint = pointById.get(black);
  if (!redPoint || !blackPoint || red === black) {
    return { domain: "invalid", volts: null, beep: false, blocked: false, liveShockRisk: false, interpretationRo: "Alege două puncte diferite." };
  }
  const powerProbe = redPoint.domain === "ac" || blackPoint.domain === "ac";
  const liveShockRisk = snapshot.acLive && powerProbe;
  if (input.procedureMode === "strict" && powerProbe && !input.isolated) {
    return {
      domain: "ac",
      volts: null,
      beep: false,
      blocked: true,
      liveShockRisk: true,
      interpretationRo: "Procedură strictă: separă și blochează energia înainte să pui sondele pe forță.",
    };
  }
  if (mode === "continuity") {
    if (!input.isolated || !input.voltageVerifiedAbsent) {
      return {
        domain: "continuity",
        volts: null,
        beep: false,
        blocked: true,
        liveShockRisk,
        interpretationRo: "Continuitatea se măsoară doar pe un circuit separat, după verificarea absenței tensiunii.",
      };
    }
    const beep = hasContinuity(input, red, black);
    return {
      domain: "continuity",
      volts: null,
      beep,
      blocked: false,
      liveShockRisk: false,
      interpretationRo: beep ? "Continuitate. Soneria multimetrului sună." : "Circuit deschis între sonde.",
    };
  }
  if (redPoint.domain !== blackPoint.domain) {
    return {
      domain: "invalid",
      volts: null,
      beep: false,
      blocked: false,
      liveShockRisk,
      interpretationRo: "Sondele sunt pe domenii diferite. Alege fie comanda de 24 V, fie forța.",
    };
  }
  if (redPoint.domain === "ac") {
    const volts = acRms(red, black, snapshot.acLive);
    return {
      domain: "ac",
      volts,
      beep: false,
      blocked: false,
      liveShockRisk,
      interpretationRo: interpretAc(volts, snapshot.acLive),
    };
  }
  const volts = (snapshot.nodeVoltages[red] ?? 0) - (snapshot.nodeVoltages[black] ?? 0);
  return {
    domain: "dc",
    volts,
    beep: false,
    blocked: false,
    liveShockRisk: false,
    interpretationRo: interpretDc(red, black, volts, snapshot, input),
  };
}

export function assessAction(action: "measure_power" | "measure_control" | "continuity" | "disassemble" | "open_door", input: LabInput): { allowed: boolean; messageRo: string } {
  const isolatedAndProven = input.isolated && input.voltageVerifiedAbsent;
  if (action === "disassemble" || action === "open_door") {
    return isolatedAndProven
      ? { allowed: true, messageRo: "Izolarea este confirmată. Poți deschide ușa în simulator." }
      : { allowed: false, messageRo: "Oprește, separă, blochează și verifică absența tensiunii înainte să deschizi sau să demontezi." };
  }
  if (action === "continuity") {
    return isolatedAndProven
      ? { allowed: true, messageRo: "Circuitul este declarat fără tensiune. Continuitatea este permisă în simulator." }
      : { allowed: false, messageRo: "Nu măsura continuitatea pe un circuit care poate fi încă alimentat." };
  }
  if (action === "measure_power" && input.procedureMode === "strict" && !input.isolated) {
    return { allowed: false, messageRo: "În modul strict, forța se măsoară după LOTO. Dacă lucrezi liber, comută modul și tratează citirea ca tensiune prezentă." };
  }
  return { allowed: true, messageRo: "Măsurătoarea este disponibilă. Citește valoarea și abia apoi trage concluzia." };
}

export function faultSummary(fault: Fault): string {
  switch (fault.type) {
    case "open_conductor":
      return `Conductor deschis: ${fault.conductorId.replaceAll("_", " ")}`;
    case "blown_protection":
      return fault.deviceId === "mcb_control" ? "MCB-ul de comandă este declanșat." : "Separatorul principal este deschis.";
    case "welded_contact":
      return "Contactul ND al contactorului este sudat.";
    case "residual_voltage":
      return `Senzorul cu 2 fire are curent de fugă ${fault.leakageMa.toFixed(1)} mA.`;
  }
}

export function plcLevel(volts: number): PlcLevel {
  if (volts >= PLC_ON_V) return "ON";
  if (volts <= PLC_OFF_V) return "OFF";
  return "INDETERMINAT";
}

function pushWire(branches: Branch[], id: string, a: string, b: string, connected: boolean) {
  if (connected) branches.push({ kind: "R", id, a, b, ohms: WIRE_OHMS });
}

function acRms(a: string, b: string, live: boolean): number {
  if (!live || a === b) return 0;
  const pair = [a, b].sort().join("-");
  const lineToLine = new Set(["L1-L2", "L1-L3", "L2-L3"]);
  const lineToRef = new Set(["L1-N", "L2-N", "L3-N", "L1-PE", "L2-PE", "L3-PE"]);
  if (lineToLine.has(pair)) return 400;
  if (lineToRef.has(pair)) return 230;
  if (pair === "N-PE") return 0;
  return 0;
}

function hasContinuity(input: LabInput, start: string, goal: string): boolean {
  const snapshotBranches = continuityEdges(input);
  const graph = new Map<string, string[]>();
  for (const edge of snapshotBranches) {
    const left = graph.get(edge.a) ?? [];
    left.push(edge.b);
    graph.set(edge.a, left);
    const right = graph.get(edge.b) ?? [];
    right.push(edge.a);
    graph.set(edge.b, right);
  }
  const seen = new Set<string>();
  const stack = [start];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node || seen.has(node)) continue;
    if (node === goal) return true;
    seen.add(node);
    for (const next of graph.get(node) ?? []) stack.push(next);
  }
  return false;
}

function continuityEdges(input: LabInput): Array<{ a: string; b: string }> {
  const open = new Set(
    input.faults.filter((fault): fault is Extract<Fault, { type: "open_conductor" }> => fault.type === "open_conductor").map((fault) => fault.conductorId),
  );
  const edges: Array<{ a: string; b: string }> = [];
  const add = (connected: boolean, a: string, b: string) => {
    if (connected) edges.push({ a, b });
  };
  const controlClosed = !input.faults.some((fault) => fault.type === "blown_protection" && fault.deviceId === "mcb_control");
  add(controlClosed, "PSU_P", "BUS24");
  add(!open.has("pnp_bn"), "BUS24", "PNP_BN");
  add(!open.has("pnp_bu"), "PNP_BU", "GND");
  add(!open.has("pnp_bk"), "PNP_BK", "PLC_DI0");
  add(!open.has("npn_bn"), "BUS24", "NPN_BN");
  add(!open.has("npn_bu"), "NPN_BU", "GND");
  add(!open.has("npn_bk"), "NPN_BK", "PLC_DI2");
  add(!open.has("tw_series"), "BUS24", "TW_A");
  add(!open.has("tw_series"), "TW_B", "PLC_DI1");
  add(!open.has("coil_a1"), "BUS24", "A1");
  add(true, "A2", "GND");
  return edges.filter(() => CONTINUITY_MAX_OHMS >= WIRE_OHMS);
}

function interpretAc(volts: number, live: boolean): string {
  if (!live) return "0 V AC. Energia de forță este separată în simulator. Confirmă și pe instalația reală, la fața locului.";
  if (volts >= 380) return "400 V AC între faze. Tensiune prezentă: oprește măsurătoarea și revino la izolare.";
  if (volts >= 200) return "230 V AC față de N sau PE. Tensiune prezentă.";
  return "0 V AC pe această pereche.";
}

function interpretDc(red: string, black: string, volts: number, snapshot: LabSnapshot, input: LabInput): string {
  const shown = `${volts.toFixed(1)} V DC`;
  const pair = new Set([red, black]);
  if (pair.has("PNP_BK") && pair.has("PLC_DI0") && Math.abs((snapshot.nodeVoltages.PNP_BK ?? 0) - (snapshot.nodeVoltages.PLC_DI0 ?? 0)) > 12) {
    return `${shown}. Diferență mare între BK și DI0: firul negru este întrerupt sau nu ajunge pe borna citită.`;
  }
  if ((red === "PLC_DI1" || black === "PLC_DI1") && !input.target2w && snapshot.di1 > PLC_ON_V) {
    return `${shown}. Senzorul cu 2 fire este în repaus, dar intrarea vede un nivel de ON. Cauza de antrenament este căderea reziduală.`;
  }
  if ((red === "PLC_DI1" || black === "PLC_DI1") && !input.target2w && snapshot.di1State === "INDETERMINAT") {
    return `${shown}. Zonă incertă pentru o intrare de 24 V. Nu decide încă: compară cu pragul din manual.`;
  }
  if (Math.abs(volts) < 1) return `${shown}. Aproape de zero pe această pereche.`;
  if (Math.abs(volts) > 20) return `${shown}. Nivel de comandă prezent.`;
  return `${shown}.`;
}
