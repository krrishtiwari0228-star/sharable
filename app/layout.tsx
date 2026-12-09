import type { Metadata, Viewport } from "next";
import PwaRegister from "./pwa-register";
import PwaInstall from "./pwa-install";
import CookieConsent from "./cookie-consent";
import "./globals.css";
import "./supplydesk-redesign.css";
import "./supplydesk-interface-v2.css";
import "./legal-pages.css";

export const metadata: Metadata = {
  title: "SupplyDesk | Wholesale Operations",
  description: "A professional wholesale workspace for distributors and dealers to manage products, orders, stock and deliveries.",
  applicationName: "SupplyDesk",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "SupplyDesk" },
  icons: { icon: "/supplydesk-icon.svg", apple: "/supplydesk-icon.svg" }
};

export const viewport: Viewport = {
  themeColor: "#286748",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><PwaRegister /><PwaInstall />{children}<CookieConsent /></body></html>;
}
