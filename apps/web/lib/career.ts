export interface CareerBlock {
  id: string;
  title: string;
  body: string;
  points: string[];
}

export const careerBlocks: CareerBlock[] = [
  {
    id: "occupation",
    title: "Ce este, de fapt, COR 741307",
    body: "Ocupația din COR este „Electrician de întreținere și reparații”. Standardul ocupațional aprobat de ANC prin Decizia nr. 452/22.09.2026 îi fixează nivelul de referință EQF 3. Un curs sau un laborator nu urcă singur acest nivel și nu înlocuiește calificarea.",
    points: [
      "Ține în funcțiune instalațiile de forță, iluminat și comandă: mentenanță planificată, reparații, probe după intervenție.",
      "Standardul are 26 de competențe. Miezul meseriei este citirea documentației, măsurarea, montajul conductoarelor, conectarea după schemă, diagnoza și întreținerea tablourilor.",
      "La același nivel, pe bază de experiență recunoscută, standardul indică și ocupații vecine: COR 741306 (protecție, relee, automatizări, măsurători) și COR 741308 (montator de instalații automatizate).",
      "Sursa de verificat: registrul ANC și textul standardului, nu un anunț de curs.",
    ],
  },
  {
    id: "anre",
    title: "COR nu este autorizația ANRE",
    body: "Codul COR descrie meseria. Autorizația ANRE, după Ordinul 66/2023, este dreptul de a proiecta sau de a executa instalații, pe grade. Fără calificare acceptată și fără anii de practică ceruți în anexă, dosarul nu se depune.",
    points: [
      "Gradul I: execuție de instalații interioare, cel mult 10 kW, sub 1 kV. Nu dă drept de proiectare.",
      "Gradul II este tot sub 1 kV, fără plafonul de 10 kW. IIA înseamnă proiectare, IIB înseamnă execuție.",
      "Gradele III și IV urcă spre medie și înaltă tensiune. Nu sunt ținta primului an.",
      "Practica se dovedește din registrul de evidență a salariaților. Perioadele fără contract nu intră în dosar.",
      "Termenele de examen și taxele se citesc pe anre.ro, la sesiunea deschisă. Se schimbă.",
    ],
  },
  {
    id: "norway",
    title: "Norvegia, doar ca orientare",
    body: "DSB nu echivalează automat o adeverință românească cu fagbrev. Pentru instalații, regulamentul cere personal calificat. Meseria apropiată de automatizări este automatiker: anlegg de joasă tensiune în sisteme automatizate. Elektriker acoperă locuințe, clădiri și industrie. Decizia o dă DSB, pe acte.",
    points: [
      "România este în UE/SEE. Cererea urmează traseul publicat de DSB pentru calificări din EØS, nu lista pentru țări din afara UE.",
      "Dosarul obișnuit cere diploma și programa, traduse, dovada practicii și pașaportul. Lista exactă este pe dsb.no.",
      "Responsabilul tehnic al unei firme (faglig ansvarlig) are alte condiții: studii relevante plus ani de practică după diplomă și, pentru lucrări la terți, proba de instalator. Nu este pasul de început.",
      "Vocabular de lucru: spenning, strøm, jordfeil, kontaktor, frekvensomformer, PLS, føler, fravær av spenning.",
    ],
  },
  {
    id: "year",
    title: "Primul an, lângă cineva calificat",
    body: "Ordinea de mai jos este de învățare. Pe o instalație reală lucrezi doar în limita instruirii primite, cu schema locului și cu o persoană care are dreptul să facă lucrarea.",
    points: [
      "Lunile 1–2: simboluri IEC, diferența 24 V DC / 230 V / 400 V, jurnal de tură. Nu rămâi singur pe un tablou.",
      "Lunile 3–4: pe o schemă oprită, separi forța de comandă. Recunoști separatorul, siguranța, contactorul, termicul, borna și eticheta.",
      "Lunile 5–6: măsurători sub supraveghere. Înveți ce pereche de sonde răspunde la întrebare, apoi citești valoarea.",
      "Lunile 7–9: senzori, electrovalvă și legătura lor cu bornele PLC. La VFD citești alarma din manualul acelui model.",
      "Lunile 10–12: la PLC citești LED-urile și faci o copie a programului înainte de orice modificare. Nu forțezi o ieșire pe o linie care încă produce.",
    ],
  },
  {
    id: "standards",
    title: "Standarde pe care le ceri la bibliotecă, nu le înlocuiești din memorie",
    body: "Un automatist bun știe ce document deschide. Nu memorează un tabel întreg și nu tratează un calculator dintr-o aplicație ca proiect.",
    points: [
      "IEC 60204-1 — echipamentul electric al mașinilor: oprire de urgență, legare la pământ, verificări.",
      "IEC 60364 — instalații electrice de joasă tensiune.",
      "IEC 61439 — ansambluri de tablouri.",
      "IEC 60947 — aparataj industrial: contactoare, întrerupătoare.",
      "IEC 61131-3 — limbajele PLC. La început citești ladder (LD). Blocurile și textul structurat vin după ce ladder-ul ți se pare familiar.",
      "IEC 60445 — identificarea bornelor și culorile. Legenda schemei rămâne deasupra obiceiului.",
    ],
  },
  {
    id: "habits",
    title: "Obiceiuri care te fac angajabil",
    body: "În primii ani te aleg pentru ordine și pentru întrebări bune, nu pentru viteza cu care schimbi o piesă.",
    points: [
      "Ține un caiet: dată, utilaj, număr schemă, punctele măsurate, valoarea, cine a fost de față, ce a rămas deschis.",
      "Învață un singur mediu de PLC de la locul de muncă. Al doilea vine după ce îl citești pe primul fără ajutor.",
      "Înainte de o modificare: copie, nume, dată, versiune de firmware. După modificare: proba pe care ai stabilit-o cu șeful de tură.",
      "Nu reseta o eroare de izolație, de supratemperatură sau de jordfeil ca să „pornească linia”.",
      "Păstrează fișa postului, pontajul și adeverințele. Fără ele, nici ANRE și nici DSB nu au ce evalua.",
    ],
  },
];

export const careerSources = [
  { label: "Standardul ocupațional COR 741307, în registrul ANC", href: "https://intern.anc.edu.ro/virtualanc/crud/standarde/standarde_ocupationale_2014_prezent/brain/upload/1790155476.pdf" },
  { label: "COR 741307, descriere publică", href: "https://www.rubinian.com/cor/741307-electrician-intretinere-reparatii" },
  { label: "ANRE — autorizarea electricienilor", href: "https://www.anre.ro/" },
  { label: "DSB — calificări și firme de instalații", href: "https://www.dsb.no/elsikkerhet/kvalifikasjoner-foretak-og-virksomhet/veiledning-til-forskrift-om-elektroforetak-mv/" },
];
