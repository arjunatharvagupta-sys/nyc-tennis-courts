import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "NYC Tennis — Every tennis court in New York City",
    template: "%s · NYC Tennis",
  },
  description:
    "Comprehensive map of all 671 tennis courts across 86 venues in New York City — public parks courts, indoor centers, and private clubs. Click any court for surfaces, season access, amenities, and directions.",
  keywords: ["NYC tennis courts", "tennis permit NYC", "indoor tennis NYC", "public tennis courts"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${fraunces.variable} font-sans`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
