import { agentOrder, localTutorReply, preflightTools, type AgentId, type TutorSceneState, type TutorTurn } from "@nordicgrid/agents";

export const runtime = "nodejs";

const agents = new Set<string>(agentOrder);

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as {
    agent?: string;
    message?: string;
    history?: TutorTurn[];
    scene?: TutorSceneState;
  } | null;

  if (!body || !body.agent || !agents.has(body.agent) || typeof body.message !== "string" || body.message.trim().length === 0 || body.message.length > 2000) {
    return Response.json({ error: "Cerere incompletă." }, { status: 400 });
  }

  const scene = sanitizeScene(body.scene);
  const history = Array.isArray(body.history)
    ? body.history.filter((turn) => turn && (turn.role === "user" || turn.role === "assistant") && typeof turn.content === "string").slice(-12)
    : [];
  const agent = body.agent as AgentId;
  const reply = localTutorReply({ agent, message: body.message.trim(), history, scene });
  const tools = preflightTools(agent, body.message, scene);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      const chunks = reply.match(/.{1,80}/g) ?? [reply];
      chunks.forEach((text, index) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text, toolCount: index === 0 ? tools.length : 0 })}\n\n`));
      });
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}

function sanitizeScene(scene: TutorSceneState | undefined): TutorSceneState {
  return {
    isolated: Boolean(scene?.isolated),
    voltageVerifiedAbsent: Boolean(scene?.voltageVerifiedAbsent),
    procedureMode: scene?.procedureMode === "free" ? "free" : "strict",
    targetPnp: Boolean(scene?.targetPnp),
    targetNpn: Boolean(scene?.targetNpn),
    target2w: Boolean(scene?.target2w),
    di0: numberOrZero(scene?.di0),
    di1: numberOrZero(scene?.di1),
    di2: numberOrZero(scene?.di2),
    pnpBk: numberOrZero(scene?.pnpBk),
    di0State: textOr(scene?.di0State, "OFF"),
    di1State: textOr(scene?.di1State, "OFF"),
    di2State: textOr(scene?.di2State, "OFF"),
    coilVoltage: numberOrZero(scene?.coilVoltage),
    loadVoltage: numberOrZero(scene?.loadVoltage),
    hold: Boolean(scene?.hold),
    bus24: numberOrZero(scene?.bus24),
    acLive: Boolean(scene?.acLive),
    faultSummariesRo: Array.isArray(scene?.faultSummariesRo) ? scene.faultSummariesRo.filter((line) => typeof line === "string").slice(0, 8) : [],
  };
}

function numberOrZero(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function textOr(value: unknown, fallback: string): string {
  return typeof value === "string" && value.length < 40 ? value : fallback;
}
