import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Demo Studio",
  description: "Transcript → Before/After → Replay → Export",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className="antialiased">{children}</body>
    </html>
  );
}
