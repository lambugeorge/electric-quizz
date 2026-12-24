export type AgentId = "safety" | "diagnostics" | "schematic" | "career";

export interface TutorSceneState {
  isolated: boolean;
  voltageVerifiedAbsent: boolean;
  procedureMode: "strict" | "free";
  targetPnp: boolean;
  targetNpn: boolean;
  target2w: boolean;
  di0: number;
  di1: number;
  di2: number;
  pnpBk: number;
  di0State: string;
  di1State: string;
  di2State: string;
  coilVoltage: number;
  loadVoltage: number;
  hold: boolean;
  bus24: number;
  acLive: boolean;
  faultSummariesRo: string[];
}

export interface TutorTurn {
  role: "user" | "assistant";
  content: string;
}
