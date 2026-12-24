export type Lesson = {
  slug: string;
  number: string;
  title: string;
  minutes: number;
  summary: string;
  objectives: string[];
  sections: { title: string; body: string }[];
};

export const lessons: Lesson[] = [
  {
    slug: "fundamente-electricitate", number: "01", title: "Fundamentele electricității", minutes: 35,
    summary: "Mărimi electrice, relații fundamentale și comportamentul circuitelor simple.",
    objectives: ["Identifică U, I, R, P și unitățile lor.", "Aplică legea lui Ohm în circuite simple.", "Compară seria cu paralelul."],
    sections: [
      { title: "Tensiune, curent și rezistență", body: "Tensiunea (U) exprimă diferența de potențial, curentul (I) este fluxul de sarcină, iar rezistența (R) se opune trecerii curentului. Unitățile principale sunt voltul (V), amperul (A) și ohmul (Ω)." },
      { title: "Legea lui Ohm", body: "Pentru un material ohmic, U = R × I. Din această relație se poate calcula R = U/I sau I = U/R. Verifică întotdeauna unitățile și ipotezele înaintea unui calcul." },
      { title: "Putere", body: "În curent continuu P = U × I. În curent alternativ puterea depinde și de tipul sarcinii și de factorul de putere. Energia este putere în timp: E = P × t." },
      { title: "Serie și paralel", body: "În serie curentul este comun, iar tensiunile se adună pe componente; rezistențele în serie se adună. În paralel tensiunea este comună, iar curenții ramurilor se adună. O schemă trebuie urmată punct cu punct." },
    ],
  },
  {
    slug: "baza-instalatii", number: "02", title: "Bază de instalații", minutes: 45,
    summary: "Alimentare monofazată/trifazată, conductori, borne și organizarea circuitelor.",
    objectives: ["Distinge faza, nulul și PE.", "Descrie diferența monofazat/trifazat.", "Explică rolul identificării și al schemei."],
    sections: [
      { title: "Sistemul monofazat", body: "Un sistem monofazat uzual poate avea conductor de fază, nul și PE. Tensiunea și configurația variază după țară, standard și instalație." },
      { title: "Sistemul trifazat", body: "Sistemul trifazat are trei conductori de fază și, în configurații comune, nul și PE. Tensinele fază-nul și fază-fază trebuie identificate din specificația sistemului local." },
      { title: "Identificarea și schemele", body: "Schemele, etichetele și identificația terminalelor trebuie să corespundă instalației reale. Diagramă unifilară, multifilară și de borne au scopuri diferite." },
      { title: "Proiectarea circuitelor", body: "Selectarea conductorului și protecției depinde de sarcină, secțiune, traseu, cădere de tensiune, temperatură și metode de instalare. Nu folosi o regulă generală în locul unui calcul/proiect verificat." },
    ],
  },
  {
    slug: "tablouri-protectii", number: "03", title: "Tablouri și protecții", minutes: 50,
    summary: "Protecții, coordonare, împământare și organizarea sigură a tabloului.",
    objectives: ["Descrie diferența dintre MCB, RCD și MCCB.", "Explică selectivitatea și puterea de întrerupere.", "Identifică informațiile minime ale unei etichete."],
    sections: [
      { title: "MCB", body: "Întreruptorul automat modular protejează împotriva supracurentului și anumitor curente de scurtcircuit. Curba, nominalul și puterea de întrerupere trebuie adecvate circuitului." },
      { title: "RCD/RCCB", body: "Dispozitivul diferențial detectează curent rezidual. Tipul, sensibilitatea și aplicabilitatea depind de sistem și de sarcina protejată; nu substituie protecția împotriva supracurentului." },
      { title: "Coordonarea protecțiilor", body: "Selectivitatea urmărește izolare doar a zonei defecte. Criterii includ caracteristicile declanșării, curenții, puterea de întrerupere și energia." },
      { title: "Ordinea și documentarea", body: "Fiecare circuit trebuie identificabil, accesibil și documentat. Schema, fișa echipamentului și starea reală trebuie să fie coerente." },
    ],
  },
  {
    slug: "motoare-pornire", number: "04", title: "Motoare și pornire", minutes: 55,
    summary: "Motoare asincrone, pornire, protecție termică și variatoare.",
    objectives: ["Explică rolul contactorului și releului termic.", "Descrie motivele pentru VFD.", "Înțelege riscurile inversării sensului."],
    sections: [
      { title: "Motorul asincron", body: "Motorul este caracterizat de putere, tensiune, curent, frecvență, viteza, cuplare și factor de serviciu. Plăcuța și manualul prevalează." },
      { title: "Comandă și protecție", body: "Contactorul comută sarcina, releul termic supraveghează suprasarcina și protecția generală tratează supracurentul/scurtcircuitul conform proiectului." },
      { title: "Invertirea rotației", body: "Schimbarea ordinii a două faze poate inversa sensul unui motor trifazat, dar proiectul trebuie să prevadă interblocări și siguranță." },
      { title: "VFD", body: "Variatorul controlează frecvența și tensiunea, adesea viteza și cuplul. Configurarea necesită compatibilitate motor/cablaj, EMC, limitări, rampă, brake și alarme." },
    ],
  },
  {
    slug: "comanda-plc", number: "05", title: "Comandă, relee și PLC", minutes: 70,
    summary: "Scheme de comandă, interblocări, intrări/ieșiri și programarea PLC.",
    objectives: ["Distinge NO și NC.", "Explică ciclul de scan PLC.", "Recunoaște riscurile unei interblocări incompletă."],
    sections: [
      { title: "Contacte și bobine", body: "NO (normal deschis) și NC (normal închis) descriu starea neactivată. Pe o schemă, verificați legenda și modul de activare real." },
      { title: "Relee și interblocări", body: "Releele separă circuite și comută contacte. Interblocarea împiedică stări periculoase sau incompatibile și trebuie implementată pe mai multe niveluri unde este necesar." },
      { title: "Arhitectura PLC", body: "PLC-ul citește intrările, execută programul și scrie ieșirile. Modulul de intrare filtrează semnalul, iar ieșirea comută sarcina specificată." },
      { title: "Limbaje și ciclul de scan", body: "IEC 61131-3 include Ladder, FBD, ST, SFC și alte limbaje. Ciclul tipic este citire—execuție—actualizare, urmat de diagnostic și comunicații." },
    ],
  },
  {
    slug: "senzori-camp", number: "06", title: "Senzori și câmp industrial", minutes: 45,
    summary: "Senzori, semnale analogice și comunicații industriale.",
    objectives: ["Distinge PNP, NPN și ieșirea analogică.", "Explică rolul 4–20 mA.", "Recunoaște problemele de rețea și EMC."],
    sections: [
      { title: "Senzori digitali", body: "Senzorii inductivi, capacitivi și optici pot avea ieșiri PNP/NPN. Polaritatea, tensiunea, sarcina și tipul intrării PLC trebuie să fie compatibile." },
      { title: "Semnale analogice", body: "Semnalul 4–20 mA este robust pe distanțe mai mari decât multe tensiuni, dar cablajul, rezistența de intrare și alimentarea trebuie proiectate." },
      { title: "Disciplinele câmpului", body: "Segregarea putere-semnal, împământarea, ecranarea și pierderile de tensiune sunt importante. Urmează manualul și reglementările aplicației." },
      { title: "Comunicare industrială", body: "Fieldbus și Industrial Ethernet transportă date, diagnostică și parametri. Defectele pot fi fizice, de adresare, topologie, protocol sau configurație." },
    ],
  },
  {
    slug: "masurare-diagnostic", number: "07", title: "Măsurare și diagnostic", minutes: 55,
    summary: "Metode de măsurare, ipoteze și verificare sistematică.",
    objectives: ["Alege un instrument adecvat.", "Construiește o secvență de diagnostic.", "Separă măsurarea de siguranță."],
    sections: [
      { title: "Instrumente", body: "Multimetrul, cleștele ampermetric și megohmmetrul au utilizări și limite diferite. Categoria CAT, tensiunea, punctele de sondare și starea testului contează." },
      { title: "Diagnostic sistematic", body: "Definește simptomele, verifică sursa și limitele, inspectează vizual, testează ipoteze una câte una și confirmă rezultatul." },
      { title: "Rezistență de izolare", body: "Testele cu megohmmetru pot aplica tensiuni periculoase și pot afecta electronica. Sunt permise doar prin proceduri competente și cu echipamentul compatibil." },
      { title: "Raportarea", body: "Documentează măsurarea, unitățile, punctul de test, instrumentul și starea sistemului. Nu prelua o măsurare dincolo de limitele instrumentului." },
    ],
  },
  {
    slug: "siguranta-izolare", number: "08", title: "Siguranță și izolare", minutes: 40,
    summary: "Pericole, proceduri locale și controlul energiei periculoase.",
    objectives: ["Enumeră pașii unui proces formal de izolare.", "Explică rolul autorizației și LOTO.", "Recunoaște limitele cursului educațional."],
    sections: [
      { title: "Identificarea energiei", body: "Sursele pot include electricitate, stocare, pneumatică, hidraulică și mișcare mecanică. Evaluarea hazardului trebuie făcută înainte de intervenție." },
      { title: "LOTO", body: "Lockout/Tagout înseamnă controlul surselor prin proceduri, dispozitive de blocare și etichetare conform standardelor și regulilor firmei." },
      { title: "Verificarea tensiunii", body: "Pentru lucrări reale se urmează procedura aprobată: verificarea instrumentului, separarea sursei, verificarea absenței tensiunii și protejarea împotriva repunerii." },
      { title: "Limite", body: "Acest curs nu substituie instruirea, permisele de lucru, calificarea, verificările instrumentelor sau procedurile aprobate ale locului." },
    ],
  },
  {
    slug: "norme-documente", number: "09", title: "Norme și documente", minutes: 40,
    summary: "Documentație, standarde, etichete, modificări și trasabilitate.",
    objectives: ["Explică rolul schemei as-built.", "Identifică sursele aplicabile ale standardului.", "Organizează modificările și rapoartele."],
    sections: [
      { title: "Sursele standardelor", body: "Standardele IEC sunt folosite ca referințe, iar adoptările și cerințele locale pot diferi. Verifică versiunea, jurisdicția și aplicabilitatea." },
      { title: "Documentație as-built", body: "Documentația reflectă configurația finală reală. Modificările trebuie corelate cu schemele, listele de borne și softul PLC." },
      { title: "Etichete și traseabilitate", body: "Etichetele trebuie să fie durabile, unice și să corespundă inventarului. Verifică preferințele locale și identificarea conductorilor." },
      { title: "Rapoarte", body: "Un raport profesional conține scop, data, punctele testate, instrumentele, setările, rezultatele, abateri și măsurile următoare." },
    ],
  },
  {
    slug: "transformatoare-energie", number: "10", title: "Transformatoare și distribuție", minutes: 50,
    summary: "Transformarea tensiunii, pierderi, împământare și alimentări critice.",
    objectives: ["Explică raportul de transformare.", "Distinge pierderile de cupru și fier.", "Recunoaște rolul alimentării ATS și UPS."],
    sections: [
      { title: "Raport de transformare", body: "Într-un transformator ideal U1/U2 = N1/N2 = I2/I1. Transformatoarele reale au pierderi, reglementare și limite termice." },
      { title: "Pierderi și încălzire", body: "Pierderile de cupru depind de curent și rezistența înfășurărilor; pierderile în fier sunt legate de materialul și fluxul magnetic. Temperatura și izolația limitează sarcina." },
      { title: "Împământarea sistemului", body: "TN, TT și IT descriu relații diferite ale punctului neutru și conductorilor protecției. Aplicarea depinde de proiect, standard și risc." },
      { title: "ATS și UPS", body: "ATS comută sursele conform logicii și interblocărilor; UPS susține sarcini și poate filtra/converti energia. Compatibilitatea neutrului, curentului de defect și bateriilor este esențială." },
    ],
  },
  {
    slug: "scurtcircuit-protectii", number: "11", title: "Scurtcircuit și coordonare", minutes: 55,
    summary: "Curent de defect, putere de întrerupere și coordonarea protecțiilor.",
    objectives: ["Explică rolul curentului de scurtcircuit.", "Distinge selectivitatea energetică de cea cronometrică.", "Recunoaște limitele unei diagrame simple."],
    sections: [
      { title: "Curent de defect", body: "Curentul de scurtcircuit depinde de sursă, impedanțe, transformatoare, conductori și configurația rețelei. Nu este estimat de un simplu raport tensiune/rezistență dacă impedanța sistemului nu este cunoscută." },
      { title: "Icu și Ics", body: "Puterea de întrerupere ultima/capacitatea de funcționare și alte valori ale producătorului trebuie să fie compatibile cu rețeaua și cerințele." },
      { title: "Coordonare", body: "Selectivitatea cronometrică separă protecțiile pe timp, iar energia limitată depinde de curba I-t și I²t. Studiile reale folosesc curbe și calcule." },
      { title: "Ajustări", body: "Setările releului motorului trebuie confirmate cu curba, capacitatea de pornire, traseul conductorului și protecția împotriva defectului." },
    ],
  },
  {
    slug: "vfd-motion-safety", number: "12", title: "VFD, motion și siguranță", minutes: 60,
    summary: "Parametri, EMC, regen, siguranța funcțională și diagnostica variatoarelor.",
    objectives: ["Descrie limitele controlului V/f și vectorial.", "Explică riscurile EMC și ale cablării.", "Distinge oprirea și siguranța funcțională."],
    sections: [
      { title: "Moduri de control", body: "V/f menține raportul orientativ tensiune/frecvență, controlul vectorial folosește modelul motorului pentru cuplu/viteza, iar servo aplicații necesită funcții dedicate." },
      { title: "Cablaj motor și EMC", body: "Lungimea, ecranarea, împământarea și filtrele influențează tensiunile pe motor, EMC și zgomotul. Urmează limitele producătorului." },
      { title: "Energia regenerativă", body: "O sarcină cu inerție poate alimenta DC bus-ul la decelerare. Frâna de recuperare, resistori și sistemul regenerativ trebuie dimensionate." },
      { title: "Safe Torque Off", body: "STO este o funcție de siguranță, nu o oprire normală de proces. Validarea Safety Integrity Level/Performance Level se face în proiectul de siguranță." },
    ],
  },
  {
    slug: "hmi-industrial-networks", number: "13", title: "HMI și rețele industriale", minutes: 55,
    summary: "Adresare, topologii, gateway-uri, ciclul de date și securitate.",
    objectives: ["Descrie rolul HMI și PLC-ului.", "Identifică adresele și tipurile de date.", "Explică importanța segmentării rețelei."],
    sections: [
      { title: "Fluxul de date", body: "PLC-ul tratează procesoare, intrări/ieșiri și comunicații; HMI citește/scrie variabile definite și nu este întotdeauna controlul logicii." },
      { title: "Adresare și topologii", body: "IP, mască, gateway, VLAN, switch și protocol trebuie coerente. Topologia înel/stea/linie are impact pe redundanță și timpi." },
      { title: "Diagnostica rețelei", body: "Verifică cablajul, alimentarea, link-ul, adresele, gateway-ul, firewall-ul, numele dispozitivului și schimbul de date înainte de rescrierea logicii." },
      { title: "Securitate", body: "Segmentarea, utilizatorii, actualizările, backup-ul și controlul accesului sunt esențiale. Modificările remote necesită procedură și test." },
    ],
  },
  {
    slug: "safety-iec-61508-61511", number: "14", title: "Siguranța funcțională", minutes: 50,
    summary: "Pericole, circuite sigure, cerințe și validarea sistemelor.",
    objectives: ["Explică conceptul de hazard și risk reduction.", "Distinge functional safety de protecția personală.", "Descrie fazele unui safety lifecycle."],
    sections: [
      { title: "Hazard și risc", body: "Siguranța funcțională reduce riscul prin sisteme proiectate, dar nu elimină automat toate pericolele. Analiza identifică evenimente și măsuri." },
      { title: "Safety lifecycle", body: "Cerințele, proiectarea, instalarea, validarea, exploatarea și modificarea trebuie gestionate și trasabile." },
      { title: "SIL / PL", body: "SIL și categorii/Performance Level sunt rezultate ale analizelor specifice standardului și aplicației, nu simple valori ale unui vendor." },
      { title: "Provocări", body: "Testarea omisă, bypass-ul, alimentarea unică, reacția dispozitivului și modificarea de proces pot invalida un sistem de siguranță." },
    ],
  },
  {
    slug: "diagnostica-avansata", number: "15", title: "Diagnostic avansat", minutes: 50,
    summary: "Hartă cauză-efect, măsurători, trenduri și raportarea defectelor.",
    objectives: ["Construiți o ipoteză verificabilă.", "Separați problema alimentării de cea de semnal.", "Raportați rezultatul reproducibil."],
    sections: [
      { title: "Hartă de defect", body: "Definiți simptomul, condiția, momentul și consecințele. O hartă cauză-efect separă sursa, cablajul, senzorul, controlul și sarcina." },
      { title: "Trend și trace", body: "Osciloscopul, trendul PLC, jurnalul HMI și măsurătorile instrumentelor pot fi corelate temporal." },
      { title: "Testare", body: "O ipoteză bună are o predicție măsurabilă. Modificarea unei singure variabile permite izolarea cauzei." },
      { title: "Închiderea defectului", body: "Reparația trebuie urmată de verificare, documentare, de testarea regresiei și, unde este necesar, de testul de siguranță." },
    ],
  },
];
