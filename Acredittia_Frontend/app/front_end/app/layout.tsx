import type { Metadata } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "./landing.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ACREDITTIA — Tu acreditación, en un solo lugar",
  description:
    "Monitorea todas tus acreditaciones —sin importar la plataforma del mandante— desde un mismo panel. Agentes IA por WhatsApp y llamada.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${spaceGrotesk.variable} ${dmSans.variable}`}>
      <body className="bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
