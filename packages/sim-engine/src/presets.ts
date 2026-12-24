import type { Fault, LabInput } from "./types";

export interface FaultPreset {
  id: string;
  labelRo: string;
  hintRo: string;
  patch: Pick<LabInput, "targetPnp" | "targetNpn" | "target2w" | "faults">;
}

export const faultPresets: FaultPreset[] = [
  {
    id: "healthy",
    labelRo: "Circuit sănătos",
    hintRo: "PNP cu țintă, fără defect injectat.",
    patch: { targetPnp: true, targetNpn: false, target2w: false, faults: [] },
  },
  {
    id: "pnp-bk-open",
    labelRo: "PNP, fir BK întrerupt",
    hintRo: "Măsoară pe senzor și apoi pe DI0.",
    patch: { targetPnp: true, targetNpn: false, target2w: false, faults: [{ type: "open_conductor", conductorId: "pnp_bk" }] },
  },
  {
    id: "pnp-bn-open",
    labelRo: "PNP, fir BN întrerupt",
    hintRo: "Fără maro, senzorul nu are plus.",
    patch: { targetPnp: true, targetNpn: false, target2w: false, faults: [{ type: "open_conductor", conductorId: "pnp_bn" }] },
  },
  {
    id: "npn-active",
    labelRo: "NPN activ pe intrare sourcing",
    hintRo: "DI2 coboară când ținta este prezentă.",
    patch: { targetPnp: false, targetNpn: true, target2w: false, faults: [] },
  },
  {
    id: "two-wire-residual",
    labelRo: "2 fire, cădere reziduală",
    hintRo: "Senzorul este în repaus, dar DI1 poate arăta ON.",
    patch: {
      targetPnp: false,
      targetNpn: false,
      target2w: false,
      faults: [{ type: "residual_voltage", sensorId: "sensor_2w", leakageMa: 2.5 }],
    },
  },
  {
    id: "control-mcb",
    labelRo: "MCB de comandă declanșat",
    hintRo: "Dispare 24 V pe bus.",
    patch: { targetPnp: true, targetNpn: false, target2w: false, faults: [{ type: "blown_protection", deviceId: "mcb_control" }] },
  },
  {
    id: "welded",
    labelRo: "Contact KM sudat",
    hintRo: "Lampa rămâne aprinsă după stop.",
    patch: { targetPnp: true, targetNpn: false, target2w: false, faults: [{ type: "welded_contact", deviceId: "km1_no" }] },
  },
  {
    id: "main-open",
    labelRo: "Separator principal deschis",
    hintRo: "Forța citește 0 V. Comanda de 24 V poate rămâne, dacă are altă sursă.",
    patch: { targetPnp: true, targetNpn: false, target2w: false, faults: [{ type: "blown_protection", deviceId: "mcb_main" }] },
  },
];

export function applyPreset(current: LabInput, presetId: string): LabInput {
  const preset = faultPresets.find((item) => item.id === presetId);
  if (!preset) return current;
  return { ...current, ...preset.patch, sealLatched: false, startHeld: false };
}

export function sameFault(left: Fault, right: Fault): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}
