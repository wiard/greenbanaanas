import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Common Phone - Greenbanaanas",
  description: "Your anonymous gateway to the void",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
