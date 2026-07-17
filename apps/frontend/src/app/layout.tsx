import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "x0 Casino — The house doesn't exist.",
  description: "Decentralized casino on Base. No admin keys. Drand randomness.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-casino-bg text-casino-text antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
