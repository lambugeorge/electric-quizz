export interface Stage {
  id: string;
  step: string;
  title: string;
  skill: string;
  summary: string;
  checks: string[];
}

export const stages: Stage[] = [
  {
    id: "safety",
    step: "01",
    title: "Siguranță și măsurători",
    skill: "safety_loto",
    summary: "Izolare, LOTO, multimetru și diferența dintre 24 V DC și 230/400 V AC.",
    checks: ["Oprește, separă, blochează, verifică absența tensiunii", "Sondele pe forță doar după separator", "24 V rămâne energie, nu un motiv să sari peste procedură"],
  },
  {
    id: "schematics",
    step: "02",
    title: "Scheme și comandă",
    skill: "schematics",
    summary: "Simboluri, circuit de forță și de comandă, automenținere, interblocare.",
    checks: ["A1-A2 este bobina", "13/14 ține contactorul după ce iei degetul de pe start", "Stop-ul NI stă în serie cu bobina"],
  },
  {
    id: "sensors",
    step: "03",
    title: "Senzori și actori",
    skill: "sensors_actuators",
    summary: "Cum alegi un senzor, cum verifici semnalul la bornă și cum comandarea unui actuator se leagă de măsurătoare.",
    checks: ["Verifici alimentarea senzorului la borne", "Potrivești semnalul cu modulul de intrare PLC", "Separi simptomele de senzor, fir și intrare"],
  },
  {
    id: "motors",
    step: "04",
    title: "Motoare și VFD",
    skill: "motors_vfd",
    summary: "Stea/triunghi, releu termic și alarmele de bază ale convertizorului.",
    checks: ["Termicul se reglează la curentul motorului", "Alarma se citește din manualul acelui VFD", "Nu reseta o eroare de izolație pe nevăzute"],
  },
  {
    id: "plc",
    step: "05",
    title: "PLC și diagnoză",
    skill: "plc_io",
    summary: "LED-uri, borne, etichete și un pas de măsură înainte de piesa de schimb.",
    checks: ["LED-ul arată nivelul electric", "Eticheta, borna și adresa trebuie să coincidă", "Măsori la senzor și la bornă înainte să schimbi modulul"],
  },
];

export interface QuizQuestion {
  id: string;
  skill: string;
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
}

export const quizQuestions: QuizQuestion[] = [
  {
    id: "loto-order",
    skill: "safety_loto",
    prompt: "Care este ordinea corectă înainte să atingi un conductor?",
    choices: ["Măsori, apoi decizi dacă oprești", "Oprești, separi, blochezi, verifici absența tensiunii", "Scoți doar siguranța de comandă", "Pui sondele pe continuitate, este mai sigur"],
    answer: 1,
    explanation: "Continuitatea și demontarea vin după separare și după proba de absență a tensiunii.",
  },
  {
    id: "dc-ac",
    skill: "safety_loto",
    prompt: "În laborator, ce citești între L1 și L2 când separatorul principal este închis?",
    choices: ["24 V DC", "230 V AC", "400 V AC", "0 V, pentru că este doar comandă"],
    answer: 2,
    explanation: "Între faze modelul arată 400 V AC. Față de N sau PE arată 230 V AC.",
  },
  {
    id: "sensor-supply",
    skill: "sensors_actuators",
    prompt: "Înainte să înlocuiești un senzor, ce verifici primul?",
    choices: ["Doar LED-ul de pe senzor", "Alimentarea senzorului la borne, semnalul și compatibilitatea intrării", "Setările programului PLC", "Numai continuitatea cablului"],
    answer: 1,
    explanation: "O diagnoză corectă separă alimentarea, cablul, senzorul și intrarea PLC.",
  },
  {
    id: "residual",
    skill: "sensors_actuators",
    prompt: "De ce un senzor cu 2 fire, în repaus, poate activa o intrare de PLC?",
    choices: ["Pentru că firul galben-verde este semnal", "Curentul de fugă produce tensiune reziduală pe intrare", "Pentru că bobina contactorului este inversată", "Pentru că întreruptorul principal este închis"],
    answer: 1,
    explanation: "Chiar blocat, senzorul cu 2 fire lasă să treacă un curent mic. Pe o impedanță mare, tensiunea trece pragul de ON.",
  },
  {
    id: "seal",
    skill: "schematics",
    prompt: "Ce ține contactorul anclanșat după ce eliberezi butonul de start?",
    choices: ["Contactul ND de automenținere, în paralel cu start", "Releul termic", "Culoarea maro", "Sursa de 24 V, singură"],
    answer: 0,
    explanation: "Auxiliarul ND se închide și ocolește butonul de start. Stop-ul NI rămâne în serie și poate deschide bobina.",
  },
  {
    id: "thermal",
    skill: "motors_vfd",
    prompt: "La ce curent reglezi releul termic al motorului?",
    choices: ["La curentul siguranței", "La curentul nominal al motorului", "La 24 A, mereu", "La curentul de scurtcircuit"],
    answer: 1,
    explanation: "Termicul protejează motorul la suprasarcină. Siguranța din amonte are alt rol.",
  },
  {
    id: "eqf-level",
    skill: "schematics",
    prompt: "Ce nivel de referință EQF scrie standardul ocupațional al COR 741307, aprobat în 2026?",
    choices: ["EQF 5, automat", "EQF 3", "EQF 7, pentru că există PLC", "Nu există nivel, codul COR este o autorizație"],
    answer: 1,
    explanation: "Decizia ANC nr. 452/22.09.2026 fixează nivelul de referință EQF 3. Codul COR nu este autorizația ANRE.",
  },
  {
    id: "anre-vs-cor",
    skill: "safety_loto",
    prompt: "Ce îți dă, singură, o adeverință de practică de la angajator?",
    choices: ["Autorizație ANRE gradul IIB", "O descriere a activității, dacă faptele sunt reale și semnate", "Fagbrev norvegian", "Dreptul de a proiecta instalații"],
    answer: 1,
    explanation: "Adeverința sprijină dosarul. Autorizația o dă ANRE, după calificare, practică și examen. DSB decide separat pentru Norvegia.",
  },
  {
    id: "plc-backup",
    skill: "plc_io",
    prompt: "Înainte să modifici un program de PLC aflat pe o linie, ce faci întâi?",
    choices: ["Forțezi ieșirea motorului ca să vezi dacă merge", "Faci o copie a programului, cu dată și versiune", "Ștergi blocul pe care nu îl înțelegi", "Resetezi toate alarmele"],
    answer: 1,
    explanation: "Copia îți lasă calea de întoarcere. Forțarea unei ieșiri pe un utilaj care produce se face doar cu procedura locului.",
  },
  {
    id: "plc-led",
    skill: "plc_io",
    prompt: "LED-ul de intrare este stins, dar pe BK măsurători 24 V. Ce verifici imediat?",
    choices: ["Schimbi PLC-ul", "Tensiunea chiar pe borna DI și continuitatea firului BK", "Inversi stea-triunghi", "Ștergi programul"],
    answer: 1,
    explanation: "Diferența dintre pinul senzorului și borna PLC indică firul, borna sau comuna, nu automat un modul defect.",
  },
];

export const lotoChecklist = [
  "Identific toate sursele, inclusiv 24 V, UPS și alte plecări.",
  "Opresc și separ vizibil energia.",
  "Blochez și pun eticheta.",
  "Verific absența tensiunii: L-L, L-N și L-PE.",
  "Abia apoi ating conductoare sau demontez.",
];

export const roadmap = [
  { week: "S1", title: "Fundație", detail: "Monorepo, ComponentSpec cu Zod, 15 piese seed și pipeline-ul care refuză căutarea de modele la runtime." },
  { week: "S2", title: "Simulator", detail: "Solver DC, verificări la senzori și intrări, injector de defecte și teste pe citiri." },
  { week: "S3", title: "Carcasă mobilă", detail: "PWA, navigație cu o mână, limba română și tracker-ul de antrenament, fără diplomă falsă." },
  { week: "S4", title: "Tablou 3D", detail: "Șină DIN, snap, coliziune, aerisire, BOM, vedere explodată și carcasă transparentă." },
  { week: "S5", title: "Schemă vie", detail: "SVG cu zoom, traseu colorat după tensiune și multimetre în bottom sheet." },
  { week: "S6", title: "Pași ghidați", detail: "LOTO blochează ușa, continuitatea și sondele pe forță în modul strict." },
  { week: "S7", title: "Teren", detail: "Quiz, cronometru de depanare, fișă offline și calculatorul orientativ de secțiune." },
  { week: "S8", title: "Agenți", detail: "Patru prompturi, unelte pe starea scenei, rută SSE și răspuns local când nu există cheie." },
  { week: "S9", title: "Telefon real", detail: "Sub 60 de draw calls, pauză în background, texturi procedurale și cache pentru ghiduri." },
  { week: "S10", title: "Verificare și staging", detail: "Un electrician citește textele, disclaimerele rămân vizibile, apoi deploy pe un host static plus ruta de tutor." },
];
