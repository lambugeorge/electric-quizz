import { getComponent, type ComponentSpec } from "@nordicgrid/catalog";

export const RAIL_HALF_MODULES = 40;
export const HALF_MODULE_MM = 9;

export interface PlacedPart {
  uid: string;
  specId: string;
  moduleIndex: number;
  colorCode?: string;
}

/** Tabloul cu care începe tura. Lățimile încap pe șina de 40 de pași, fără suprapunere. */
export const starterCabinet: PlacedPart[] = [
  { uid: "rail-psu", specId: "psu-24v-5a", moduleIndex: 0 },
  { uid: "rail-mcb", specId: "mcb-3p-c16", moduleIndex: 8 },
  { uid: "rail-km", specId: "contactor-9a-24dc", moduleIndex: 14 },
  { uid: "rail-ol", specId: "overload-1-6-2-5", moduleIndex: 19 },
  { uid: "rail-plc", specId: "plc-compact-16", moduleIndex: 24 },
  { uid: "door-sensor-2w", specId: "sensor-2w", moduleIndex: 0 },
];

export function spanOf(spec: ComponentSpec): number {
  const width = spec.dimensionsMm.dinWidth ?? spec.dimensionsMm.width;
  return Math.max(1, Math.round(width / HALF_MODULE_MM));
}

export function overlaps(parts: PlacedPart[], spec: ComponentSpec, moduleIndex: number, ignoreUid?: string): boolean {
  const start = moduleIndex;
  const end = moduleIndex + spanOf(spec);
  if (start < 0 || end > RAIL_HALF_MODULES) return true;
  return parts.some((part) => {
    if (part.uid === ignoreUid) return false;
    const other = getComponent(part.specId);
    if (!other || other.mount !== "din") return false;
    const otherEnd = part.moduleIndex + spanOf(other);
    return start < otherEnd && part.moduleIndex < end;
  });
}

export function nextFreeModule(parts: PlacedPart[], spec: ComponentSpec): number | null {
  const width = spanOf(spec);
  for (let index = 0; index <= RAIL_HALF_MODULES - width; index += 1) {
    if (!overlaps(parts, spec, index)) return index;
  }
  return null;
}

export function clearanceIssues(parts: PlacedPart[]): string[] {
  const psu = parts.find((part) => part.specId === "psu-24v-5a");
  const vfd = parts.find((part) => part.specId === "vfd-0k75");
  if (!psu || !vfd) return [];
  const psuSpec = getComponent(psu.specId);
  const vfdSpec = getComponent(vfd.specId);
  if (!psuSpec || !vfdSpec) return [];
  const psuEnd = psu.moduleIndex + spanOf(psuSpec);
  const vfdEnd = vfd.moduleIndex + spanOf(vfdSpec);
  const leftEnd = psu.moduleIndex < vfd.moduleIndex ? psuEnd : vfdEnd;
  const rightStart = psu.moduleIndex < vfd.moduleIndex ? vfd.moduleIndex : psu.moduleIndex;
  if (rightStart - leftEnd < 2) {
    return ["Lasă cel puțin 18 mm între sursa de 24 V și convertizorul de frecvență."];
  }
  return [];
}
