import type { Metadata, Viewport } from "next";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";
import { portfolio } from "@/data/portfolio";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
  axes: ["wdth"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || portfolio.url;
const title = `${portfolio.name} — ${portfolio.role}, ex-frontend developer`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: `%s — ${portfolio.name}`,
  },
  description: portfolio.description,
  applicationName: `${portfolio.name} — Portfolio`,
  authors: [{ name: portfolio.name }],
  creator: portfolio.name,
  keywords: [
    portfolio.name,
    "product designer",
    "frontend developer",
    "design engineer",
    "portfolio",
    "design systems",
    "interaction design",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: portfolio.name,
    title,
    description: portfolio.description,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: `${portfolio.name}, ${portfolio.role.toLowerCase()} — a dot-matrix portrait above the name in large letters`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: portfolio.description,
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0c0c0d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body>{children}</body>
    </html>
  );
}
