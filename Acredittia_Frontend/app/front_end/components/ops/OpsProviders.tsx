"use client";

/**
 * Providers de la consola interna sin su propia sidebar:
 * las vistas viven en el shell del portal (Sidebar del admin).
 */
import { I18nProvider } from "@/lib/ops/i18n";
import { ThemeProvider } from "@/lib/ops/theme";
import "@/app/ops-styles/ops.css";

export default function OpsProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <I18nProvider>
        <div className="ops-root -mx-2 min-h-full rounded-xl px-1 py-1 md:-mx-0">
          {children}
        </div>
      </I18nProvider>
    </ThemeProvider>
  );
}
