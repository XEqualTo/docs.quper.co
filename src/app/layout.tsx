import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Quper Documentation",
  description:
    "Official documentation for Quper — AWS Redshift observability, cost intelligence, and monitoring platform.",
  keywords: [
    "Quper",
    "Redshift",
    "AWS",
    "FinOps",
    "observability",
    "documentation",
  ],
  authors: [{ name: "Quper Team" }],
  openGraph: {
    title: "Quper Documentation",
    description:
      "Official documentation for Quper — AWS Redshift observability, cost intelligence, and monitoring platform.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
