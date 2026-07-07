import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Sora } from "next/font/google";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "EchoTask — AI-Powered Meeting Intelligence Platform",
  description:
    "Every meeting should end with clear actions, accountability, and execution. EchoTask automatically transcribes, analyzes, and transforms meetings into structured tasks.",
  openGraph: {
    title: "EchoTask — AI-Powered Meeting Intelligence Platform",
    description:
      "Automatically transcribe, analyze, and transform meetings into structured tasks and decisions.",
    type: "website",
    siteName: "EchoTask",
  },
  twitter: {
    card: "summary_large_image",
    title: "EchoTask — AI-Powered Meeting Intelligence Platform",
    description:
      "Automatically transcribe, analyze, and transform meetings into structured tasks and decisions.",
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
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} ${sora.variable}`}
    >
      <body className="min-h-full bg-bg-primary font-sans text-text-primary antialiased">
        <ThemeProvider>
          <Providers>{children}</Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
