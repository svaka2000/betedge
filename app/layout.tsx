import type { Metadata } from "next";
import { Fira_Code, Fira_Sans } from "next/font/google";
import "./globals.css";

const firaSans = Fira_Sans({
  variable: "--font-fira-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const firaCode = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "BetEdge AI — Every book. Every line. One edge.",
  description:
    "AI-powered sports betting analytics: line shopping across every major sportsbook, +EV bets vs the devigged sharp line, arbitrage alerts, and PrizePicks soft-line detection. Analytics only — we never take a wager.",
  metadataBase: new URL("https://betedge-omega.vercel.app"),
  openGraph: {
    title: "BetEdge AI — Every book. Every line. One edge.",
    description:
      "Find the best bets and best odds across all sportsbooks with AI. Line shopping, +EV screening, arbitrage, and pick'em edges.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${firaSans.variable} ${firaCode.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">{children}</body>
    </html>
  );
}
