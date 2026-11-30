import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { AppBar } from "@/components/shell/app-bar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Kanu OS · Propuesta para Kanu Center",
    template: "%s · Kanu OS",
  },
  description:
    "Propuesta interactiva: un ecosistema digital propio para Kanu Center. Página web, portal de padres, reservaciones, pagos, Back Office, CRM y automatizaciones.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#F7F3EB",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-cream">
          Saltar al contenido
        </a>
        <AppBar />
        <div id="contenido" className="flex flex-1 flex-col">
          {children}
        </div>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "var(--kanu-paper)",
              color: "var(--kanu-ink)",
              border: "1px solid var(--kanu-line)",
              borderRadius: "14px",
              fontFamily: "var(--font-sans)",
            },
          }}
        />
      </body>
    </html>
  );
}
