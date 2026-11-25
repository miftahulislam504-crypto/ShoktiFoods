import { Hind_Siliguri, Inter } from "next/font/google";

// Self-hosted at build time by next/font (no runtime request to Google).
export const hind = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-hind",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const fontVariables = `${hind.variable} ${inter.variable}`;
