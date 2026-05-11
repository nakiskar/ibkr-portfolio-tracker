import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IBKR Portfolio Desk",
  description: "A local portfolio tracker interface for IBKR holdings.",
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
