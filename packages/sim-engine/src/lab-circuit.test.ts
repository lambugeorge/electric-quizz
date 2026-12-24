import assert from "node:assert/strict";
import test from "node:test";
import { solveMna } from "./mna";
import { measure, simulate } from "./lab-circuit";
import { defaultLabInput, type LabInput } from "./types";

function lab(patch: Partial<LabInput> = {}): LabInput {
  return { ...defaultLabInput, procedureMode: "free", ...patch };
}

test("divizorul MNA cade la jumătate", () => {
  const voltages = solveMna([
    { kind: "V", id: "src", a: "A", b: "GND", volts: 24 },
    { kind: "R", id: "r1", a: "A", b: "M", ohms: 10000 },
    { kind: "R", id: "r2", a: "M", b: "GND", ohms: 10000 },
  ]);
  assert.ok(Math.abs((voltages.A ?? 0) - 24) < 0.05);
  assert.ok(Math.abs((voltages.M ?? 0) - 12) < 0.05);
});

test("PNP sănătos duce DI0 peste 20 V", () => {
  const snap = simulate(lab({ targetPnp: true }));
  assert.ok(snap.di0 > 20);
  assert.equal(snap.di0State, "ON");
});

test("firul BK întrerupt lasă senzorul sus și PLC-ul jos", () => {
  const snap = simulate(lab({ faults: [{ type: "open_conductor", conductorId: "pnp_bk" }] }));
  assert.ok((snap.nodeVoltages.PNP_BK ?? 0) > 20);
  assert.ok(snap.di0 < 1);
  const reading = measure(lab({ faults: snap.faults }), snap, "PNP_BK", "PLC_DI0", "voltage");
  assert.match(reading.interpretationRo, /întrerupt/i);
});

test("firul BN întrerupt stinge ieșirea PNP", () => {
  const snap = simulate(lab({ faults: [{ type: "open_conductor", conductorId: "pnp_bn" }] }));
  assert.ok((snap.nodeVoltages.PNP_BK ?? 0) < 1);
  assert.ok(snap.di0 < 1);
});

test("NPN activ trage DI2 jos, iar în repaus DI2 rămâne sus", () => {
  const active = simulate(lab({ targetPnp: false, targetNpn: true }));
  const idle = simulate(lab({ targetPnp: false, targetNpn: false }));
  assert.ok(active.di2 < 2);
  assert.ok(idle.di2 > 20);
});

test("senzorul cu 2 fire în repaus rămâne sub prag, iar fuga mare dă ON fals", () => {
  const healthy = simulate(lab({ targetPnp: false, target2w: false }));
  const residual = simulate(
    lab({
      targetPnp: false,
      target2w: false,
      faults: [{ type: "residual_voltage", sensorId: "sensor_2w", leakageMa: 2.5 }],
    }),
  );
  const energized = simulate(lab({ targetPnp: false, target2w: true }));
  assert.ok(healthy.di1 < 6);
  assert.equal(healthy.di1State, "OFF");
  assert.ok(residual.di1 > 15);
  assert.equal(residual.di1State, "ON");
  assert.ok(energized.di1 > 18);
});

test("MCB-ul de comandă și LOTO scot 24 V, separatorul principal scoate doar forța", () => {
  const blown = simulate(lab({ faults: [{ type: "blown_protection", deviceId: "mcb_control" }] }));
  const isolated = simulate(lab({ isolated: true }));
  const main = simulate(lab({ faults: [{ type: "blown_protection", deviceId: "mcb_main" }] }));
  assert.ok(blown.bus24 < 1);
  assert.ok(isolated.bus24 < 1);
  assert.equal(isolated.acLive, false);
  assert.ok(main.bus24 > 20);
  assert.equal(main.acLive, false);
  const live = measure(lab(), simulate(lab()), "L1", "N", "voltage");
  assert.equal(live.volts, 230);
  assert.equal(live.liveShockRisk, true);
  const dead = measure(lab({ isolated: true }), isolated, "L1", "L2", "voltage");
  assert.equal(dead.volts, 0);
});

test("modul strict blochează sondele pe forță înainte de LOTO", () => {
  const input = lab({ procedureMode: "strict", isolated: false });
  const reading = measure(input, simulate(input), "L1", "L2", "voltage");
  assert.equal(reading.blocked, true);
  assert.equal(reading.volts, null);
});

test("continuitatea pe BK dispare când firul este deschis și cere absența tensiunii", () => {
  const blocked = measure(lab(), simulate(lab()), "PNP_BK", "PLC_DI0", "continuity");
  assert.equal(blocked.blocked, true);
  const safe = lab({ isolated: true, voltageVerifiedAbsent: true });
  const closed = measure(safe, simulate(safe), "PNP_BK", "PLC_DI0", "continuity");
  const opened = measure(
    { ...safe, faults: [{ type: "open_conductor", conductorId: "pnp_bk" }] },
    simulate({ ...safe, faults: [{ type: "open_conductor", conductorId: "pnp_bk" }] }),
    "PNP_BK",
    "PLC_DI0",
    "continuity",
  );
  assert.equal(closed.beep, true);
  assert.equal(opened.beep, false);
});

test("contactul sudat ține lampa după stop, fără să țină bobina", () => {
  const input = lab({
    startHeld: false,
    stopPressed: true,
    sealLatched: false,
    faults: [{ type: "welded_contact", deviceId: "km1_no" }],
  });
  const snap = simulate(input);
  assert.equal(snap.hold, false);
  assert.ok(snap.coilVoltage < 1);
  assert.ok(snap.loadVoltage > 20);
});

test("butonul de pornire alimentează bobina", () => {
  const snap = simulate(lab({ startHeld: true }));
  assert.ok(snap.coilVoltage > 18);
  assert.equal(snap.hold, true);
});
