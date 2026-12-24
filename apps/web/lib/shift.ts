export type ShiftGoal = "absence" | "hold" | "stop" | "diagnose";

export interface ShiftChoice {
  id: string;
  label: string;
}

export interface ShiftMission {
  id: string;
  step: string;
  title: string;
  brief: string;
  skill: string;
  goal: ShiftGoal;
  preset: string | null;
  answer: string | null;
  choices: ShiftChoice[];
  success: string;
}

export const shiftMissions: ShiftMission[] = [
  {
    id: "shift-absence",
    step: "01",
    title: "Închide tura în siguranță",
    brief: "Separă energia, lasă sondele pe L1 și L2, apoi confirmă absența tensiunii. Ușa tabloului rămâne blocată până atunci.",
    skill: "safety_loto",
    goal: "absence",
    preset: null,
    answer: null,
    choices: [],
    success: "Forța este separată și proba de 0 V este notată.",
  },
  {
    id: "shift-hold",
    step: "02",
    title: "Lasă contactorul să se țină singur",
    brief: "Comanda de 24 V este înapoi. Ține START până aude anclanșarea, apoi ia degetul. Automenținerea trebuie să rămână închisă.",
    skill: "schematics",
    goal: "hold",
    preset: "healthy",
    answer: null,
    choices: [],
    success: "Bobina rămâne alimentată după ce ai eliberat START.",
  },
  {
    id: "shift-stop",
    step: "03",
    title: "Oprește din butonul NI",
    brief: "Contactorul este deja anclanșat. STOP trebuie să deschidă bobina. Dacă lampa ar rămâne aprinsă, contactul ar fi sudat.",
    skill: "schematics",
    goal: "stop",
    preset: null,
    answer: null,
    choices: [],
    success: "Bobina a căzut. Contactul nu a rămas sudat.",
  },
  {
    id: "shift-residual",
    step: "04",
    title: "Intrarea se aprinde fără piesă în fața senzorului",
    brief: "Senzorul cu 2 fire este în repaus. Uită-te la DI1 și alege explicația. Nu schimba PLC-ul din prima.",
    skill: "plc_io",
    goal: "diagnose",
    preset: "two-wire-residual",
    answer: "two-wire-residual",
    choices: [
      { id: "two-wire-residual", label: "Curentul de fugă ține DI1 peste pragul de ON" },
      { id: "main-open", label: "Separatorul de forță este deschis" },
      { id: "sensor-broken", label: "Senzorul este defect și trebuie înlocuit imediat" },
    ],
    success: "Un senzor cu 2 fire poate aprinde intrarea și fără țintă.",
  },
];
