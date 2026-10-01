import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { PrinterProvider } from "@/lib/printer-context"

export const metadata: Metadata = {
  title: "CarbonControl · Teptin",
  description: "Ovládání a monitoring 3D tiskárny Elegoo Centauri Carbon",
  generator: "v0.dev",
  // ikona dlazdice z portalu (absolutni cesta mimo basePath; generuje yunohost-portal/scripts/build_link_icons.py)
  icons: {
    icon: "/portal/icons/carboncontrol.png",
    shortcut: "/portal/icons/carboncontrol.png",
    apple: "/portal/icons/carboncontrol.png",
  },
}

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
            {/* okno Vzhled (styl + barvy) otevře nova-boot.js */}
            <button type="button" className="nx-look-btn" data-nx-look-picker="">
              Vzhled
            </button>
          </div>
        </header>
        <main className="nx-shell">
          <PrinterProvider>{children}</PrinterProvider>
        </main>
      </body>
    </html>
  )
}
