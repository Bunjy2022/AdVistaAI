import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AdVista AI | Education Ad Intelligence",
  description: "AI-powered Meta Ads dashboards for colleges, schools, universities, and education marketing agencies."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
