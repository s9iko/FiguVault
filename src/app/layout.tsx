import type { Metadata, Viewport } from "next";
import { DM_Sans, Inter } from "next/font/google";
import "./globals.css";

// latin-ext carries the peso sign
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });
// DM Sans has no peso sign, so Inter supplies it. The automatic Arial fallback would get there first.
const dmSans = DM_Sans({ variable: "--font-dm-sans", adjustFontFallback: false, subsets: ["latin", "latin-ext"], axes: ["opsz"] });

export const metadata: Metadata = {
  title: { default: "FiguVault", template: "%s | FiguVault" },
  description: "A private vault for your collectibles.",
};

export const viewport: Viewport = { themeColor: "#0b0b0d", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${dmSans.variable} antialiased`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
