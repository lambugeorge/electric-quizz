/** Coduri de culoare pentru conductoare, după convenția de laborator IEC 60445. */
export const iecConductorColors = [
  { code: "BN", nameRo: "Maro", nameEn: "Brown", nameNo: "Brun", hex: "#8a5a32", typicalUseRo: "+24 V DC sau fază L1, după legendă" },
  { code: "BK", nameRo: "Negru", nameEn: "Black", nameNo: "Svart", hex: "#1c1c1c", typicalUseRo: "Semnal senzor sau fază, după legendă" },
  { code: "GY", nameRo: "Gri", nameEn: "Grey", nameNo: "Grå", hex: "#8b9096", typicalUseRo: "Fază sau semnal secundar" },
  { code: "BU", nameRo: "Albastru", nameEn: "Blue", nameNo: "Blå", hex: "#2f6fdb", typicalUseRo: "0 V DC sau neutru N" },
  { code: "GNYE", nameRo: "Verde-galben", nameEn: "Green-yellow", nameNo: "Gul-grønn", hex: "#c6b000", typicalUseRo: "PE, exclusiv protecție" },
  { code: "WH", nameRo: "Alb", nameEn: "White", nameNo: "Hvit", hex: "#e7e4dc", typicalUseRo: "Al doilea semnal, senzor 4 fire" },
] as const;

export type ConductorCode = (typeof iecConductorColors)[number]["code"];

/**
 * Valori orientative de curent admisibil pentru cupru, pozare în canal, o singură coloană.
 * Nu înlocuiesc tabelele din normative și nici proiectul instalației.
 */
export const indicativeAmpacity = [
  { sectionMm2: 0.75, amps: 8, ferruleRo: "Ferulă 0,75" },
  { sectionMm2: 1, amps: 11, ferruleRo: "Ferulă 1,0" },
  { sectionMm2: 1.5, amps: 14, ferruleRo: "Ferulă 1,5" },
  { sectionMm2: 2.5, amps: 19, ferruleRo: "Ferulă 2,5" },
  { sectionMm2: 4, amps: 26, ferruleRo: "Papuc inelar / furcă 4" },
  { sectionMm2: 6, amps: 33, ferruleRo: "Papuc 6" },
] as const;

export const sizingDisclaimerRo =
  "Calcul orientativ de antrenament. Secțiunea, protecția și căderea de tensiune se confirmă în proiect, după normativul aplicabil, modul de pozare, temperatura și lungimea reală.";

const COPPER_RESISTIVITY = 0.0175;

export interface VoltageDropInput {
  lengthM: number;
  sectionMm2: number;
  currentA: number;
  supplyV: number;
  /** Dus-întors pentru circuite DC și monofazate. */
  roundTrip?: boolean;
}

export interface VoltageDropResult {
  dropV: number;
  dropPercent: number;
  resistanceOhm: number;
  withinFivePercent: boolean;
  disclaimerRo: string;
}

export function voltageDrop(input: VoltageDropInput): VoltageDropResult {
  const trips = input.roundTrip === false ? 1 : 2;
  const resistanceOhm = (trips * COPPER_RESISTIVITY * input.lengthM) / input.sectionMm2;
  const dropV = resistanceOhm * input.currentA;
  const dropPercent = input.supplyV > 0 ? (dropV / input.supplyV) * 100 : 0;
  return {
    dropV,
    dropPercent,
    resistanceOhm,
    withinFivePercent: dropPercent <= 5,
    disclaimerRo: sizingDisclaimerRo,
  };
}

export function suggestSection(currentA: number): (typeof indicativeAmpacity)[number] | undefined {
  return indicativeAmpacity.find((row) => row.amps >= currentA);
}
