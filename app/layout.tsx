import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YouthPay — Understand your money",
  description: "Connect your email, and YouthPay turns bank alerts into one clear Money Health Score.",
};

export const viewport: Viewport = {
  themeColor: "#0e0b1a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
