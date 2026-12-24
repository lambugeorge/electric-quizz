const resources = [
  { organization: "IEC", title: "Standarde și activități internaționale", note: "Punct de plecare pentru standarde electrice și sisteme de control. Verifică adoptarea și versiunea locală.", href: "https://www.iec.ch/" },
  { organization: "Siemens", title: "SIMATIC și automatizare industrială", note: "Documentație de produs, arhitecturi și instrumente pentru PLC/HMI/drive.", href: "https://www.siemens.com/global/en/products/automation.html" },
  { organization: "Rockwell Automation", title: "Controlere și soluții industriale", note: "Resurse pentru controlere, rețele, motoare și arhitecturi industriale.", href: "https://www.rockwellautomation.com/" },
  { organization: "Schneider Electric", title: "Resurse de automatizare și distribuție", note: "Ghiduri de produs și soluții pentru instalații, protecții și energie.", href: "https://www.se.com/" },
  { organization: "PLCopen", title: "IEC 61131-3", note: "Organizație care publică materiale și activități legate de limbaje și practici PLC.", href: "https://plcopen.org/" },
  { organization: "OSHA", title: "Controlul energiei periculoase", note: "Material de referință pentru Lockout/Tagout și controlul hazardelor industriale.", href: "https://www.osha.gov/control-hazardous-energy" },
  { organization: "IEC 61508", title: "Siguranța funcțională a sistemelor E/E/PE", note: "Referință oficială pentru conceptul de siguranță funcțională; aplicarea specifică necesită expertiză.", href: "https://www.iec.ch/safety" },
  { organization: "ABB", title: "Motoare, convertizoare și electrificare", note: "Documentație de produs și aplicații pentru actionare și distribuție.", href: "https://new.abb.com/" },
];

export default function ResourcesPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="font-bold text-blue-700">BIBLIOTECA DE REFERINȚE</p>
        <h1 className="mt-2 text-3xl font-black">Materiale oficiale și standarde</h1>
        <p className="mt-3 max-w-3xl leading-7 text-slate-600">
          Linkurile sunt orientative. Fişierele, versiunile și cerințele pot avea acces restricționat sau se pot modifica.
          Pentru proiectarea reală folosește standardul local adoptat, manualul exact al echipamentului și autoritatea competentă.
        </p>
      </header>
      <div className="grid gap-3 md:grid-cols-2">
        {resources.map((resource) => (
          <a key={resource.href} href={resource.href} target="_blank" rel="noreferrer" className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-400">
            <p className="text-xs font-bold text-blue-700">{resource.organization}</p>
            <h2 className="mt-2 text-lg font-black">{resource.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{resource.note}</p>
            <p className="mt-3 text-sm font-bold text-blue-700">Deschide ↗</p>
          </a>
        ))}
      </div>
    </div>
  );
}
