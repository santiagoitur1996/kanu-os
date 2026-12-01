import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { DemoBar } from "@/components/shell/demo-bar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Iturbide Herrera Studio · Digital Commerce & Studio OS",
    template: "%s · IH Studio OS",
  },
  description:
    "Propuesta interactiva de transformación digital para Iturbide Herrera Studio: tienda internacional, Bespoke Designer, portal de clientes, Back Office y Trade Program. Demostración con datos ficticios.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#F7F5F0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-12 focus:z-[100] focus:bg-charcoal focus:px-4 focus:py-2 focus:text-ivory">
          Saltar al contenido
        </a>
        <DemoBar />
        <div id="contenido" className="flex flex-1 flex-col">
          {children}
        </div>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--ih-paper)",
              color: "var(--ih-charcoal)",
              border: "1px solid var(--ih-line-strong)",
              borderRadius: "2px",
              fontFamily: "var(--font-sans)",
            },
          }}
        />
      </body>
    </html>
  );
}
