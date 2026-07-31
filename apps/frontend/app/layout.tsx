import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "EchoTask — AI-Powered Meeting Intelligence Platform",
  description:
    "Every meeting should end with clear actions, accountability, and execution. EchoTask automatically transcribes, analyzes, and transforms meetings into structured tasks.",
  icons: {
    icon: "/echo-logo2.png",
    apple: "/echo-logo2.png",
  },
  openGraph: {
    title: "EchoTask — AI-Powered Meeting Intelligence Platform",
    description:
      "Automatically transcribe, analyze, and transform meetings into structured tasks and decisions.",
    type: "website",
    siteName: "EchoTask",
    images: "/echo-logo2.png",
  },
  twitter: {
    card: "summary_large_image",
    title: "EchoTask — AI-Powered Meeting Intelligence Platform",
    description:
      "Automatically transcribe, analyze, and transform meetings into structured tasks and decisions.",
    images: "/echo-logo2.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-full bg-bg-primary font-sans text-text-primary antialiased">
        <ThemeProvider>
          <Providers>{children}</Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
