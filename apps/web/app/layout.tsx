import type { Metadata, Viewport } from "next";
import { AppNav } from "@/components/AppNav";
import { LabProvider } from "@/components/LabProvider";
import { PwaRegister } from "@/components/PwaRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "ElectroLearn",
  description: "Platformă de studiu pentru bazele electricității, tablouri, automatizări și siguranță.",
  applicationName: "ElectroLearn",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "ElectroLearn", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ro">
      <body>
        <LabProvider>
          <AppNav />
          <main className="mx-auto min-h-dvh max-w-5xl px-4 pb-28 pt-4">{children}</main>
        </LabProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
