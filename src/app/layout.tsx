import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import ScrollAnimations from "@/components/ScrollAnimations";
import BackgroundAnimation from "@/components/BackgroundAnimation";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bhargavsinh | Front End Developer",
  description:
    "Portfolio of Bhargavsinh - Front End Developer with 2+ years of experience building scalable web and mobile applications using React JS and React Native.",
  keywords: [
    "React",
    "React Native",
    "Front End Developer",
    "Next.js",
    "Portfolio",
  ],
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX`}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-XXXXXXXXXX');
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col antialiased">
        <BackgroundAnimation />
        <Navbar />
        <SmoothScroll>
          <ScrollAnimations />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
