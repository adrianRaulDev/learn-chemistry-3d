import type { Metadata } from "next";
import "./globals.css";
import { ThemeSync } from "@/components/layout/ThemeSync";

export const metadata: Metadata = {
  title: "Aprenda Química 3D — Lições Interativas",
  description: "Explore átomos, ligações, moléculas, eletroquímica e reações em 3D no navegador.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <body className="antialiased transition-colors duration-200 selection:bg-sky-500/30 selection:text-sky-900 dark:selection:text-sky-200">
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
