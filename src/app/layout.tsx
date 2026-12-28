import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { TrackerProvider } from "@/context/TrackerContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "NET CS JRF TRACKER 2027",
  description:
    "Personal UGC NET & JRF Computer Science and Applications preparation tracker for the June 2027 examination.",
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
      className="h-full antialiased"
    >
      <body className="min-h-full">
        <TrackerProvider>
          <AppShell>{children}</AppShell>
        </TrackerProvider>
      </body>
    </html>
  );
}
