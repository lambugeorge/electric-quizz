export type ConductorId =
  | "pnp_bn"
  | "pnp_bu"
  | "pnp_bk"
  | "npn_bn"
  | "npn_bu"
  | "npn_bk"
  | "tw_series"
  | "coil_a1";

export type Fault =
  | { type: "open_conductor"; conductorId: ConductorId }
  | { type: "blown_protection"; deviceId: "mcb_control" | "mcb_main" }
  | { type: "welded_contact"; deviceId: "km1_no" }
  | { type: "residual_voltage"; sensorId: "sensor_2w"; leakageMa: number };

export type FieldAction = "measure_power" | "measure_control" | "continuity" | "disassemble" | "open_door";

export interface LabInput {
  isolated: boolean;
  voltageVerifiedAbsent: boolean;
  targetPnp: boolean;
  targetNpn: boolean;
  target2w: boolean;
  startHeld: boolean;
  stopPressed: boolean;
  sealLatched: boolean;
  procedureMode: "strict" | "free";
  faults: Fault[];
}

export interface ProbePoint {
  id: string;
  labelRo: string;
  domain: "dc" | "ac";
  groupRo: string;
}

export interface ProbeReading {
  domain: "dc" | "ac" | "invalid" | "continuity";
  volts: number | null;
  beep: boolean;
  blocked: boolean;
  liveShockRisk: boolean;
  interpretationRo: string;
}

export interface LabSnapshot {
  nodeVoltages: Record<string, number>;
  di0: number;
  di1: number;
  di2: number;
  di0State: PlcLevel;
  di1State: PlcLevel;
  di2State: PlcLevel;
  coilVoltage: number;
  loadVoltage: number;
  hold: boolean;
  bus24: number;
  acLive: boolean;
  faults: Fault[];
  faultSummariesRo: string[];
}

export type PlcLevel = "ON" | "OFF" | "INDETERMINAT";

export const defaultLabInput: LabInput = {
  isolated: false,
  voltageVerifiedAbsent: false,
  targetPnp: true,
  targetNpn: false,
  target2w: false,
  startHeld: false,
  stopPressed: false,
  sealLatched: false,
  procedureMode: "strict",
  faults: [],
};
