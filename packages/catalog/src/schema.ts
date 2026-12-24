import { z } from "zod";

/** Categorii din catalogul unificat. Modelele 3D de producție intră prin pipeline, nu prin căutare la runtime. */
export const componentCategorySchema = z.enum([
  "MCCB",
  "MCB",
  "RCD",
  "RCBO",
  "Contactor",
  "OverloadRelay",
  "Timer",
  "SSR",
  "PSU24V",
  "PLC",
  "IOModule",
  "VFD",
  "SensorPNP",
  "SensorNPN",
  "Sensor2Wire",
  "TerminalBlock",
  "Cable",
  "Busbar",
  "Duct",
  "DinRail",
]);

export const pinRoleSchema = z.enum([
  "line",
  "neutral",
  "pe",
  "dc_plus",
  "dc_minus",
  "signal",
  "coil",
  "no",
  "nc",
  "input",
  "output",
  "sensor_bn",
  "sensor_bu",
  "sensor_bk",
  "sensor_wh",
  "other",
]);

export const mountSchema = z.enum(["din", "door", "duct", "reference"]);

export const electricalRatingsSchema = z.object({
  voltageType: z.enum(["DC", "AC", "AC/DC"]),
  /** Tensiuni nominale de referință, în volți. */
  voltageV: z.array(z.number().positive()).min(1),
  currentA: z.number().positive().optional(),
  poles: z.number().int().positive().optional(),
  controlVoltageV: z.number().positive().optional(),
  breakingCapacityKa: z.number().positive().optional(),
  sensitivityMa: z.number().positive().optional(),
  /** Curent rezidual tipic la senzor 2 fire, în stare blocată. */
  leakageCurrentMa: z.number().positive().optional(),
  powerKw: z.number().positive().optional(),
});

export const dimensionsSchema = z.object({
  /** Adâncime față-spate, mm. */
  length: z.number().positive(),
  /** Lățime de-a lungul șinei DIN, mm. */
  width: z.number().positive(),
  height: z.number().positive(),
  /** Lățime ocupată pe șină, dacă diferă de carcasă. */
  dinWidth: z.number().positive().optional(),
});

export const pinoutSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: pinRoleSchema,
  descriptionRo: z.string().min(1),
  descriptionEn: z.string().min(1),
});

export const cadSourceSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("procedural"),
    builder: z.string().min(1),
  }),
  z.object({
    kind: z.literal("gltf"),
    url: z.string().url(),
    draco: z.boolean(),
    ktx2: z.boolean(),
  }),
]);

export const componentSpecSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  manufacturer: z.string().min(1),
  model: z.string().min(1),
  category: componentCategorySchema,
  nameRo: z.string().min(1),
  nameEn: z.string().min(1),
  nameNo: z.string().min(1).optional(),
  standards: z.array(z.string().min(1)).min(1),
  electricalRatings: electricalRatingsSchema,
  dimensionsMm: dimensionsSchema,
  pinout: z.array(pinoutSchema).min(1),
  cadSource: cadSourceSchema,
  datasheetUrl: z.string().url().optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  mount: mountSchema,
  similarClass: z.string().min(1),
  teachingNotesRo: z.string().min(1),
  tags: z.array(z.string()).min(1),
});

export type ComponentCategory = z.infer<typeof componentCategorySchema>;
export type ComponentSpec = z.infer<typeof componentSpecSchema>;
export type Pinout = z.infer<typeof pinoutSchema>;
export type CadSource = z.infer<typeof cadSourceSchema>;

export function parseCatalog(data: unknown): ComponentSpec[] {
  const parts = z.array(componentSpecSchema).parse(data);
  const ids = new Set<string>();
  for (const part of parts) {
    if (ids.has(part.id)) {
      throw new Error(`ID duplicat în catalog: ${part.id}`);
    }
    ids.add(part.id);
  }
  return parts;
}
