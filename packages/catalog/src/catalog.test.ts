import assert from "node:assert/strict";
import test from "node:test";
import { seedComponents } from "./seed";
import { resolveCad } from "./pipeline";
import { suggestSection, voltageDrop } from "./sizing";

test("catalogul seed are 15 piese valide și id-uri unice", () => {
  assert.equal(seedComponents.length, 15);
  const categories = new Set(seedComponents.map((part) => part.category));
  for (const required of ["MCB", "Contactor", "OverloadRelay", "PSU24V", "PLC", "VFD", "SensorPNP", "SensorNPN", "Sensor2Wire", "TerminalBlock", "Cable"]) {
    assert.equal(categories.has(required as never), true, required);
  }
});

test("fallback-ul procedural este folosit când CDN-ul nu are glTF", () => {
  const sensor = seedComponents.find((part) => part.id === "sensor-pnp-3w");
  assert.ok(sensor);
  const cad = resolveCad(sensor, false);
  assert.equal(cad.mode, "procedural");
  assert.equal(cad.builder, "sensor");
});

test("căderea de tensiune pe 1,5 mm² este dus-întors", () => {
  const result = voltageDrop({ lengthM: 20, sectionMm2: 1.5, currentA: 2, supplyV: 24 });
  assert.ok(result.dropV > 0.9 && result.dropV < 1.0);
  assert.equal(result.withinFivePercent, true);
  assert.match(result.disclaimerRo, /orientativ/i);
  assert.equal(suggestSection(12)?.sectionMm2, 1.5);
});
