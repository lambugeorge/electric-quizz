import assert from "node:assert/strict";
import test from "node:test";
import { agentPrompts } from "./prompts";
import { agentTools } from "./tools";
import { localTutorReply, preflightTools } from "./local-tutor";
import type { TutorSceneState } from "./types";

const scene: TutorSceneState = {
  isolated: false,
  voltageVerifiedAbsent: false,
  procedureMode: "strict",
  targetPnp: true,
  targetNpn: false,
  target2w: false,
  di0: 0.2,
  di1: 4.8,
  di2: 23.5,
  pnpBk: 23.4,
  di0State: "OFF",
  di1State: "OFF",
  di2State: "ON",
  coilVoltage: 0,
  loadVoltage: 0,
  hold: false,
  bus24: 24,
  acLive: true,
  faultSummariesRo: ["Conductor deschis: pnp bk"],
};

test("fiecare agent are prompt, titlu și cel puțin o unealtă", () => {
  for (const agent of ["safety", "diagnostics", "schematic", "career"] as const) {
    assert.match(agentPrompts[agent].system, /Nu promite echivalare/);
    assert.ok(agentTools.some((tool) => tool.agents.includes(agent)));
  }
});

test("ofițerul LOTO blochează demontarea cât timp forța este prezentă", () => {
  const reply = localTutorReply({
    agent: "safety",
    message: "Deschid ușa și demontez contactorul.",
    history: [],
    scene,
  });
  assert.match(reply, /Nu continui/);
  const tools = preflightTools("safety", "vreau continuitate", scene);
  assert.ok(tools.some((tool) => tool.name === "check_loto"));
});

test("antrenorul întreabă înainte să numească firul BK", () => {
  const first = localTutorReply({ agent: "diagnostics", message: "DI0 este stins.", history: [], scene });
  assert.match(first, /Înainte de cauză/);
  const second = localTutorReply({
    agent: "diagnostics",
    message: "BK are 23 V și DI0 are 0 V.",
    history: [{ role: "user", content: "DI0 este stins." }],
    scene,
  });
  assert.match(second, /firul negru deschis/);
});
