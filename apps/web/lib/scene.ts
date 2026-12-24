import type { TutorSceneState } from "@nordicgrid/agents";
import type { LabInput, LabSnapshot } from "@nordicgrid/sim-engine";

export function toTutorScene(input: LabInput, snapshot: LabSnapshot): TutorSceneState {
  return {
    isolated: input.isolated,
    voltageVerifiedAbsent: input.voltageVerifiedAbsent,
    procedureMode: input.procedureMode,
    targetPnp: input.targetPnp,
    targetNpn: input.targetNpn,
    target2w: input.target2w,
    di0: snapshot.di0,
    di1: snapshot.di1,
    di2: snapshot.di2,
    pnpBk: snapshot.nodeVoltages.PNP_BK ?? 0,
    di0State: snapshot.di0State,
    di1State: snapshot.di1State,
    di2State: snapshot.di2State,
    coilVoltage: snapshot.coilVoltage,
    loadVoltage: snapshot.loadVoltage,
    hold: snapshot.hold,
    bus24: snapshot.bus24,
    acLive: snapshot.acLive,
    faultSummariesRo: snapshot.faultSummariesRo,
  };
}
