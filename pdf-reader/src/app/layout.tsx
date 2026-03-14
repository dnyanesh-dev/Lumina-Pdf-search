// src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import "react-pdf-highlighter/dist/style.css";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "Lumina — PDF Research Reader",
  description: "Read, annotate, and organise your research PDFs",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
