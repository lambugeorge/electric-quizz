import type { CadSource, ComponentSpec } from "./schema";

/**
 * Pipeline de ingestie, rulat la build sau dintr-un job de admin.
 * Runtime-ul nu descarcă modele din internet: folosește catalogul validat,
 * URL-uri glTF proprii (Draco + KTX2) și, dacă lipsesc, builderul procedural.
 */
export const ingestionStages = [
  "import-csv-json-aprobat",
  "validate-component-spec",
  "convert-glb-draco-ktx2",
  "publish-cdn-propriu",
  "cache-service-worker",
  "fallback-procedural",
] as const;

export interface ResolvedCad {
  mode: "procedural" | "gltf";
  builder?: string;
  url?: string;
  draco: boolean;
  ktx2: boolean;
}

export function resolveCad(spec: ComponentSpec, cdnAvailable = false): ResolvedCad {
  const source: CadSource = spec.cadSource;
  if (source.kind === "gltf" && cdnAvailable) {
    return { mode: "gltf", url: source.url, draco: source.draco, ktx2: source.ktx2 };
  }
  if (source.kind === "procedural") {
    return { mode: "procedural", builder: source.builder, draco: false, ktx2: false };
  }
  return { mode: "procedural", builder: "generic-module", draco: false, ktx2: false };
}
