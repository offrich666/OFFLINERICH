import type { Metadata } from "next";
import { IBM_Plex_Mono, Outfit } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CryptoTracepolicy | Crypto Fraud Refund & Recovery",
    template: "%s | CryptoTracepolicy",
  },
  description:
    "CryptoTracepolicy (CTP) recovers losses from fake crypto exchanges, brokers, and investment schemes through tracing, bank disputes, and success-fee representation. Offices in the UK, California, and Sweden.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="site-shell min-h-full font-sans text-ink">
        <LocaleProvider>
          <div className="atmosphere" aria-hidden="true" />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </LocaleProvider>
      </body>
    </html>
  );
}
