import { Hind_Siliguri, Poppins } from "next/font/google";

// Self-hosted at build time by next/font (no runtime request to Google).
export const hind = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const fontVariables = `${hind.variable} ${poppins.variable}`;
