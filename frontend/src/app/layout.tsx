import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SKP Generator – Glad2Glow",
  description: "Platform pengisian Surat Kesepakatan Program Glad2Glow",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
