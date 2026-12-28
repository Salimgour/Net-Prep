import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "PrepOrbit — Plan Smart. Prepare Deep. Achieve More.",
    template: "%s | PrepOrbit",
  },
  description:
    "A modern personalized competitive exam preparation platform. Your personal space for structured learning, progress tracking and exam readiness.",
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
