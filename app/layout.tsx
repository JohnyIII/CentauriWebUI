import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { PrinterProvider } from "@/lib/printer-context"

export const metadata: Metadata = {
  title: "CarbonControl · Teptin",
  description: "Ovládání a monitoring 3D tiskárny Elegoo Centauri Carbon",
  generator: "v0.dev",
  icons: {
    icon: "/placeholder-logo.png",
    shortcut: "/placeholder-logo.png",
    apple: "/placeholder-logo.png",
  },
}

const MODES = [
  { id: "auto", label: "Auto" },
  { id: "papir", label: "Papír" },
  { id: "noc", label: "Noc" },
  { id: "ruze", label: "Růže" },
]

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="cs" suppressHydrationWarning>
      <head>
        {/* synchronne: nova-boot nastavi data-nx-mode jeste pred vykreslenim (rezim sdileny s portalem) */}
        <script src="/design/nova/nova-boot.js" />
        <link rel="stylesheet" href="/design/nova/nova-base.css" />
      </head>
      <body className="nx-app" data-tone="amber">
        <header className="nx-head">
          <div className="nx-head__bar">
            <a className="nx-head__brand" href="/portal/" title="Zpět na portál">
              <span className="nx-head__home">Teptin</span>
              <span className="nx-head__sep">·</span>
              <span className="nx-head__app">CarbonControl</span>
            </a>
            <div className="nx-modes" role="group" aria-label="Barvy vzhledu">
              {MODES.map((mode) => (
                <button key={mode.id} type="button" data-nx-mode-set={mode.id} suppressHydrationWarning>
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </header>
        <main className="nx-shell">
          <PrinterProvider>{children}</PrinterProvider>
        </main>
      </body>
    </html>
  )
}
