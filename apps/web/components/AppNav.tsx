"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Acasă" },
  { href: "/lectii", label: "Lecții" },
  { href: "/quiz", label: "Quizuri" },
  { href: "/calculatoare", label: "Calculatoare" },
  { href: "/resurse", label: "Resurse" },
  { href: "/progres", label: "Progres" },
];

export function AppNav() {
  const pathname = usePathname();
  return (
    <header className="no-print">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-xs font-black text-white">EL</span>
          <span className="text-base font-black text-slate-900">ElectroLearn</span>
        </Link>
        <p className="hidden text-sm text-slate-500 sm:block">Pregătire pentru electronica și instalațiile electrice</p>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur">
        <ul className="mx-auto grid max-w-3xl grid-cols-6">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`flex min-h-16 items-center justify-center px-1 text-center text-[11px] font-bold sm:text-xs ${active ? "text-blue-700" : "text-slate-500"}`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
