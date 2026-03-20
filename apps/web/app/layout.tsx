import type { Metadata } from "next";
import { Header } from "../components/header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Turf | Join better amateur sports games",
  description:
    "Launch-ready platform for hosting and joining amateur sports games with payments, reminders, and trust tooling."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-[var(--font-body)]">
        <Header />
        {children}
      </body>
    </html>
  );
}
