import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fair-Play Guard | AI Contract Analyzer",
  description: "AI-powered contract analysis that identifies hidden contradictions and predatory clauses. Protect yourself from fine print traps.",
  keywords: ["contract analyzer", "legal AI", "consumer protection", "fine print", "contract review"],
  authors: [{ name: "Fair-Play Guard" }],
  openGraph: {
    title: "Fair-Play Guard | AI Contract Analyzer",
    description: "Stop getting stung by fine print. Our AI Legal Auditor finds sneaky contradictions in contracts.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
