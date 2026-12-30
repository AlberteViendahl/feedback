import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "demo-site",
  description: "Demo site for the feedback widget",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="da">
      <body>{children}</body>
    </html>
  );
}
