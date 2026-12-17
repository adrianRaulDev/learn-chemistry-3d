import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="pt-BR">
      <body className="antialiased selection:bg-sky-500/30 selection:text-sky-200">
        {children}
      </body>
    </html>
  );
}
