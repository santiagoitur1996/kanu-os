import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { AppBar } from "@/components/shell/app-bar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Stationary Studio OS · Propuesta",
    template: "%s · Stationary Studio OS",
  },
  description:
    "Propuesta interactiva de transformación digital para Stationary Photography: sitio y portafolio, portal de clientes, galerías privadas y Back Office.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#F8F5EF",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-ivory">
          Saltar al contenido
        </a>
        <AppBar />
        <div id="contenido" className="flex flex-1 flex-col">
          {children}
        </div>
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: "var(--st-charcoal)",
              color: "var(--st-ivory)",
              border: "none",
              borderRadius: "4px",
              fontFamily: "var(--font-sans)",
              fontSize: "13px",
            },
          }}
        />
      </body>
    </html>
  );
}
