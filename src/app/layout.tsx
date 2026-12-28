import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NET CS JRF TRACKER 2027",
  description:
    "Multi-user SaaS UGC NET & JRF Computer Science (Paper 2) study planning platform for June 2027.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
