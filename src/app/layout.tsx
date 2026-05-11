import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Local System Test",
  description: "A small interactive Next.js test page built locally.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
