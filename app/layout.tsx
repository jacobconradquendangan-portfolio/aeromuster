import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import AppFrame from "@/components/app-frame";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SafePass — Airport Emergency Services",
  description:
    "SafePass is the passenger safety companion for Clark International Airport: emergency maps, evacuation procedures, hotlines and recovery guidance.",
  applicationName: "SafePass",
  icons: { icon: "/img/logo.png", apple: "/img/logo.png" },
  appleWebApp: {
    capable: true,
    title: "SafePass",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#f7f2ed",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** Applies the saved palette before first paint so a reload never flashes light mode. */
const themeInitScript = `try{if(window.localStorage.getItem("safepass-theme")==="dark"){document.documentElement.classList.add("theme-dark")}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans">
        <AppFrame>{children}</AppFrame>
      </body>
    </html>
  );
}
