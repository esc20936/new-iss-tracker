import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = Space_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ISS Tracker — Live International Space Station Map",
  description:
    "Track the International Space Station in real time on a 3D globe with accurate day/night lighting, live telemetry, orbital path prediction, and ground stations.",
  keywords: [
    "ISS",
    "International Space Station",
    "satellite tracker",
    "live ISS map",
    "orbit",
    "where is the ISS",
  ],
  openGraph: {
    title: "ISS Tracker — Live International Space Station Map",
    description:
      "Real-time 3D tracking of the International Space Station with accurate lighting and orbital prediction.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#05070d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#05070d] text-white">{children}</body>
    </html>
  );
}
