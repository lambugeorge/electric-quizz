"use client";

import { useEffect, useState } from "react";

type Question = { id: number; topic: string; q: string; options: string[]; answer: number; why: string };

const questions: Question[] = [
  {id:1,topic:"Bază",q:"Ce unitate se folosește pentru tensiune?",options:["Amper","Volt","Ohm","Watt"],answer:1,why:"Tensiunea se măsoară în volți (V)."},
  {id:2,topic:"Bază",q:"Ce exprimă legea lui Ohm U = R × I?",options:["Tensiunea în funcție de R și I","Puterea în funcție de timp","Frecvența în funcție de viteza motorului","Energia în funcție de sarcină"],answer:0,why:"U este tensiunea, R rezistența și I curentul."},
  {id:3,topic:"Putere",q:"Care este relația simplă pentru puterea electrică în curent continuu?",options:["P = U × I","P = U / R","P = R / I","P = U + I"],answer:0,why:"Puterea activă în DC se exprimă simplu P = U × I."},
  {id:4,topic:"Circuite",q:"Într-un circuit serie, ce este același prin toate componentele?",options:["Tensiunea","Curentul","Puterea","Rezistența fiecărei ramuri"],answer:1,why:"O singură cale în serie conduce același curent prin componente."},
  {id:5,topic:"Circuite",q:"Într-un circuit paralel ideal, ce este comun pe toate ramurile?",options:["Curentul","Tensiunea","Rezistența","Puterea"],answer:1,why:"Ramurile conectate la aceleași puncte au aceeași tensiune."},
  {id:6,topic:"Contacte",q:"Ce înseamnă NO la un contact?",options:["Normal deschis","Normal operat","Neconectat obligatoriu","Nivel operațional"],answer:0,why:"NO este normal deschis și se închide în funcție de activarea dispozitivului."},
  {id:7,topic:"Contacte",q:"Ce înseamnă NC la un contact?",options:["Normal închis","Nivel conectat","Niciodată controlat","Nul curent"],answer:0,why:"NC este normal închis și se deschide la activarea funcției asociate."},
  {id:8,topic:"Protecții",q:"Ce protejează în mod obișnuit un RCD/RCCB?",options:["Numai supratensiuni","Curentul rezidual la diferențele de curent","Numai supracurentul conductoarelor","Tensiunea insuficientă"],answer:1,why:"RCD/RCCB detectează curent rezidual, în anumite aplicații indicând o fugă."},
  {id:9,topic:"Protecții",q:"Ce protejează de obicei un MCB?",options:["Doar luminile","Supracurent și unele defecte de scurtcircuit","Doar temperatura","Doar căderea de tensiune"],answer:1,why:"MCB-ul protejează împotriva supracurentului și este proiectat pentru anumite curente de scurtcircuit."},
  {id:10,topic:"Cablare",q:"Ce conductor este uzual galben-verde?",options:["Faza","Nulul","PE","Semnalul"],answer:2,why:"Conductorul de protecție PE este uzual galben-verde."},
  {id:11,topic:"Motoare",q:"Ce dispozitiv controlează frecvența și tensiunea alimentării unui motor AC?",options:["RCCB","VFD","MCB","Termostat"],answer:1,why:"Convertizorul de frecvență (VFD) controlează viteza motorului prin tensiune/frecvență."},
  {id:12,topic:"Motoare",q:"Ce poate proteja un releu termic?",options:["Motorul de suprasarcină termică","Doar supratensiunea","Doar scurtcircuitul","Doar vibrațiile"],answer:0,why:"Releul termic supraveghează, în unele scheme, suprasarcina motorului."},
  {id:13,topic:"Contactor",q:"Care este principala funcție a unui contactor?",options:["Comandarea unor sarcini de putere cu o bobină","Transformarea AC în DC","Protejarea tuturor motorilor de scurtcircuit","Înlocuirea întrerupătorului principal"],answer:0,why:"Contactorul comută circuite de putere prin acționarea bobinei."},
  {id:14,topic:"PLC",q:"Ce este un automat programabil (PLC)?",options:["Un releu termic","Un controler industrial pentru programarea intrărilor și ieșirilor","Un aparat exclusiv de măsurare","Un cablu de comunicații"],answer:1,why:"PLC-ul preia intrări, execută programul și actualizează ieșirile."},
  {id:15,topic:"PLC",q:"Ce descrie ciclul de scan al PLC-ului?",options:["Citire intrări — executare — scriere ieșiri, repetat","Doar alimentarea modulelor","Doar salvarea HMI","Doar programarea în Office"],answer:0,why:"Majoritatea PLC-urilor urmează repetitiv citirea, executarea și actualizarea ieșirilor."},
  {id:16,topic:"PLC",q:"Ce limbaj standard este asociat cu simboluri/contacte și bobine?",options:["Ladder (LD)","SQL","HTML","Python exclusiv"],answer:0,why:"Ladder este un limbaj IEC 61131-3 reprezentat ca contacte, bobine și blocuri."},
  {id:17,topic:"Senzori",q:"Un senzor PNP comută semnalul în raport cu ce punct?",options:["În mod obișnuit spre pozitiv","În mod obișnuit spre negativ","Numai spre PE","Numai spre derivați"],answer:0,why:"Într-un senzor PNP cu trei fire, ieșirea comută spre pozitiv (sursă)."},
  {id:18,topic:"Senzori",q:"Un senzor NPN comută semnalul în raport cu ce punct?",options:["Pozitiv","În mod obișnuit spre zero/negativ","Numai PE","Numai împământarea internațională"],answer:1,why:"Într-un senzor NPN cu trei fire, ieșirea comută spre zero/negativ."},
  {id:19,topic:"Analoge",q:"Ce interval este frecvent folosit pentru semnale analogice industriale în două direcții?",options:["4–20 mA","0–1 Hz","230–400 mA","100–240 kV"],answer:0,"why":"4–20 mA este un standard industrial frecvent pentru semnale analogice."},
  {id:20,topic:"Analoge",q:"Avantajul semnalului 4–20 mA față de tensiune în lungi căi este:",options:["Este mai puțin sensibil la căderea de tensiune pe cablu","Are întotdeauna mai mare putere","Nu necesită împământare niciodată","Este exclusiv digital"],answer:0,why:"Curentul este mai robust la căderile de tensiune pe linii decât semnale tensionale."},
  {id:21,topic:"Măsurare",q:"Ce instrument este folosit în mod obișnuit pentru măsurarea rezistenței de izolare?",options:["Megohmmetru","Osciloscop exclusiv","Detector de 230 V","Sondă logică"],answer:0,why:"Megohmmetrul aplică tensiunea de încercare adecvată pentru măsurarea rezistenței de izolare."},
  {id:22,topic:"Măsurare",q:"Înaintea unei măsurări pe circuite reale, ce trebuie verificat?",options:["Numai bateria instrumentului","Instruirea, procedura, categoria și corespondența instrumentului","Culoarea husei","Exclusiv manualul motorului"],answer:1,why:"Siguranța instrumentului, categoria, procedura și instruirea sunt esențiale."},
  {id:23,topic:"Siguranță",q:"Ce înseamnă LOTO?",options:["Lockout/Tagout: controlarea energiei prin blocare și etichetare","O strategie de măsurare","Un standard pentru HMI","Un tip de releu"],answer:0,why:"LOTO este controlul energiei periculoase prin blocare, etichetare și procedură."},
  {id:24,topic:"Siguranță",q:"Ce este necesar înainte de lucrul pe o sursă separată?",options:["O presupunere după aspect","Procedura locală de izolare și verificare a absenței tensiunii","Să se poată vedea LED-ul","Să fie întuneric"],answer:1,why:"Separarea și verificarea se fac conform procedurii aprobate, nu după aspect."},
  {id:25,topic:"Semnificații",q:"Ce înseamnă PE?",options:["Conductor de protecție","Putere electrică","Poziție externă","Program elaborat"],answer:0,why:"PE este Protective Earth / conductor de protecție."},
  {id:26,topic:"Relee",q:"Ce indică A1–A2 în multe scheme?",options:["Bornele bobinei unui releu sau contactor","Bornele fazei principală","Numai un senzor","Partea de putere a unui transformator"],answer:0,why:"A1–A2 sunt uzual bornele bobinei, dar legenda echipamentului prevalează."},
  {id:27,topic:"Trifazat",q:"Ce se schimbă de obicei pentru inversarea direcției unui motor trifazat?",options:["Ordinea a două faze","Numai N","Numai PE","Numai frecvența fără faze"],answer:0,why:"Schimbarea ordinii a două faze poate inversa câmpul rotativ, conform proiectării."},
  {id:28,topic:"Trifazat",q:"Ce tensiune este cel mai des asociată în România cu sistemul 230/400 V?",options:["230 V fază–nul, 400 V fază–fază","230 V doar fază–fază","400 V fază–nul","24 V fază–nul"],answer:0,why:"În sistemul 230/400 V uzual, tensiunea este orientativ 230 V fază–nul și 400 V fază–fază."},
  {id:29,topic:"Comutare",q:"Ce trebuie să conțină o interblocare sigură?",options:["Doar o etichetă","Controlul logicii și a stării reale de risc","O lumină mereu aprinsă","O nouă fază"],answer:1,why:"Interblocarea trebuie proiectată din hazard, stări și răspunsuri reale."},
  {id:30,topic:"VFD",q:"Ce fenomen poate apărea la cablarea VFD-motor dacă nu este luat în calcul?",options:["Supratensiuni/reflecții și EMC","Creștere garantată a izolării","Eliminarea automată a armonicilor","Pierdere de frecvență la toate cablurile"],answer:0,why:"Convertizoarele pot genera EMC, armonici și tensiuni pe cablaje de motor."},
  {id:31,topic:"Documentație",q:"Ce este un schema as-built?",options:["Schema documentată după modificările reale","Schema numai inițială","O factură","Un raport meteorologic"],answer:0,why:"As-built reflectă starea finală reală și modificările executate."},
  {id:32,topic:"Norme",q:"Când se aplică un standard național?",options:["Când este relevant și în vigoare pentru instalație/jurisdicție","Oricând, indiferent de țară","Numai dacă apare în publicitate","Niciodată"],answer:0,why:"Aplicabilitatea depinde de jurisdicție, versiune și domeniul lucrării."},
  {id:33,topic:"Diagnostica",q:"Un sondaj sistematic în diagnostic începe de obicei cu:",options:["Înlocuirea aleatorie a pieselor","Definirea simptomelor și verificarea sursei","Deconectarea tuturor măsurătorilor","Ignorarea manualului"],answer:1,why:"Definiția problemei și verificarea sursei sunt primele pași siguri."},
  {id:34,topic:"Comunicare",q:"Ce este Industrial Ethernet?",options:["Rețele Ethernet adaptate pentru mediul și cerințele industriale","Un motor AC","Un tip de conductor PE","Un releu termic"],answer:0,why:"Industrial Ethernet folosește IP/Ethernet cu cerințe industriale de fiabilitate."},
  {id:35,topic:"Siguranță",q:"Ce rol are verificarea absenței tensiunii?",options:["Confirmă lipsa tensiunii conform procedurii aprobate","Confirmă că lucrul este autorizat permanent","Înlocuiește echipamentul de protecție","Demonstrează că toate sursele sunt izolate"],answer:0,why:"Verificarea este o etapă de procedură și se realizează cu instrumente adecvate."},
  {id:36,topic:"Calificare",q:"Ce califică un curs online singur pentru lucrări electrice?",options:["Orice drepturi locale","Niciun drept automat; cerințele locale și practica sunt separate","Autorizație ANRE în orice țară","Calificarea de electrician în Norvegia"],answer:1,why:"Cursurile educaționale nu acordă automat drepturi sau calificări locale."},
  {id:37,topic:"Calcul · curent",q:"Un consumator monofazat consumă 2300 W la 230 V, cos φ = 1. Ce curent este estimat?",options:["5 A","10 A","15 A","20 A"],answer:1,why:"I = P/(U × cos φ) = 2300/(230 × 1) = 10 A."},
  {id:38,topic:"Calcul · trifazat",q:"Un motor electric de 11 kW la 400 V, cos φ = 0.8 și η = 0.9. Cât este aproximativ curentul estimat?",options:["22 A","30 A","44 A","55 A"],answer:0,why:"I = P/(√3 × U × cos φ × η) = 11000/(1.732 × 400 × 0.8 × 0.9) ≈ 22 A."},
  {id:39,topic:"Calcul · putere",q:"Un receptor trifazat echilibrat are ULL = 400 V, I = 10 A și cos φ = 0.8. Care este puterea aproximativă?",options:["3.2 kW","5.5 kW","6.9 kW","9.2 kW"],answer:1,why:"P = √3 × 400 × 10 × 0.8 ≈ 5543 W, adică circa 5.5 kW."},
  {id:40,topic:"Calcul · rezistență",q:"Pe o sarcină ohmică de 24 V trec 3 A. Ce rezistență are?",options:["6 Ω","8 Ω","72 Ω","27 Ω"],answer:1,why:"R = U/I = 24/3 = 8 Ω."},
  {id:41,topic:"Calcul · cădere",q:"Căderea de tensiune pe o alimentare 230 V este 4.6 V. Cât procent reprezintă?",options:["1%","2%","3%","4%"],answer:1,why:"4.6/230 × 100 = 2%."},
  {id:42,topic:"Calcul · 4–20 mA",q:"Un semnal 4–20 mA este 12 mA. Ce poziție procentuală pe scară reprezintă?",options:["25%","50%","75%","100%"],answer:1,why:"(12−4)/(20−4) = 8/16 = 50%."},
  {id:43,topic:"Calcul · sarcină",q:"Două încărcări monofazate de 230 V sunt 10 A și 6 A pe aceeași fază ideal echilibrată. Care este curentul total estimat?",options:["16 A","60 A","4 A","13.8 A"],answer:0,why:"Pe ramurile în paralel curenții se adună: 10 + 6 = 16 A, dacă sunt pe aceeași sursă și condițiile sunt compatibile."},
  {id:44,topic:"Calcul · putere",q:"O rezistență de 10 Ω este alimentată la 20 V. Ce putere disipă ideal?",options:["20 W","40 W","200 W","400 W"],answer:1,why:"P = U²/R = 400/10 = 40 W."},
  {id:45,topic:"Calcul · trifazat",q:"Trei sarcini monofazate echivalente de 230 V sunt 10 A fiecare și sunt distribuite 1 pe fiecare fază 400 V. Cum sunt considerate ideal?",options:["Perfect echilibrate","În serie","În paralel pe o singură fază","Fără N"],answer:0,why:"O sarcină egală pe fiecare fază, cu tensiunile și curenții corespunzători, este echilibrată ideal."},
  {id:46,topic:"Calcul · decibeli",q:"Ce metodă este corectă pentru convertirea semnalului 4–20 mA în procentul poziției?",options:["(măsurat−4)/(20−4) × 100","măsurat×20/4","20−măsurat","măsurat/4"],answer:0,why:"Formula normalizează mA față de intervalul 4–20 mA."},
  {id:47,topic:"Calcul · secțiune",q:"Pentru o lungime dublată la același curent și aceleași limite, căderea teoretică se:",options:["Înjumătățește","Dublează","Nu se modifică","Devine pătrată"],answer:1,why:"Într-o aproximare liniară, căderea rezistivă este proporțională cu lungimea."},
  {id:48,topic:"Calcul · consum",q:"Un aparat de 1500 W funcționează 4 ore. Cât consumă?",options:["3 kWh","6 kWh","15 kWh","60 kWh"],answer:1,why:"E = P × t = 1.5 kW × 4 h = 6 kWh."},
];

const SESSION_KEY = "electrolearn_seen_quiz_ids";

export default function QuizPage() {
  const [bank, setBank] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    let seen: number[] = [];
    try { seen = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "[]"); } catch {}
    let available = questions.filter((item) => !seen.includes(item.id));
    if (available.length < 10) {
      seen = [];
      available = questions;
    }
    const nextSeen = [...seen];
    const chosen: Question[] = [];
    const pool = [...available];
    while (chosen.length < 10 && pool.length) {
      const position = Math.floor(Math.random() * pool.length);
      const [item] = pool.splice(position, 1);
      chosen.push(item);
      nextSeen.push(item.id);
    }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSeen));
    setBank(chosen);
  }, []);

  const question = bank[index];

  const answer = (choice: number) => {
    if (selected !== null) return;
    setSelected(choice);
    if (choice === question.answer) setScore((value) => value + 1);
  };

  const next = () => {
    if (index === bank.length - 1) { setFinished(true); return; }
    setIndex((value) => value + 1);
    setSelected(null);
  };

  if (finished) return (
    <section className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm">
      <p className="font-bold text-blue-700">REZULTAT</p>
      <h1 className="mt-3 text-3xl font-black">Ai obținut {score} din {bank.length}</h1>
      <p className="mt-3 leading-7 text-slate-600">Acest rezultat este educațional și nu reprezintă o evaluare oficială.</p>
      <button type="button" onClick={() => window.location.reload()} className="mt-6 rounded-xl bg-blue-700 px-5 py-3 font-bold text-white">Începe alt set</button>
    </section>
  );

  if (!question) return <p className="text-slate-500">Se pregătește quizul…</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header className="flex items-end justify-between">
        <div><p className="font-bold text-blue-700">QUIZ ADAPTAT · {question.topic}</p><h1 className="mt-2 text-3xl font-black">Testează ce ai învățat</h1></div>
        <span className="text-sm font-bold text-slate-500">{index + 1}/{bank.length}</span>
      </header>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-blue-600 transition-all" style={{width:`${((index+1)/bank.length)*100}%`}} /></div>
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-xl font-black leading-8">{question.q}</h2>
        <div className="mt-5 grid gap-3">
          {question.options.map((option, choice) => {
            const correct = selected !== null && choice === question.answer;
            const wrong = selected === choice && choice !== question.answer;
            return <button key={option} type="button" onClick={() => answer(choice)} className={`rounded-xl border p-4 text-left font-bold ${correct ? "border-emerald-500 bg-emerald-50 text-emerald-900" : wrong ? "border-red-400 bg-red-50 text-red-900" : "border-slate-200 hover:border-blue-400"}`}>
              {String.fromCharCode(65+choice)}. {option}
            </button>;
          })}
        </div>
        {selected !== null && <div className="mt-5 rounded-xl bg-slate-100 p-4 text-sm leading-6 text-slate-700"><strong>Explicație:</strong> {question.why}</div>}
        {selected !== null && <button type="button" onClick={next} className="mt-5 w-full rounded-xl bg-blue-700 px-5 py-3 font-bold text-white">{index === bank.length-1 ? "Vezi rezultatul" : "Întrebarea următoare"}</button>}
      </section>
    </div>
  );
}
