"use client";

import { useState } from "react";
import { Menu, X, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = ["Keno", "Dice", "Coin Flip", "Roulette", "Crash"];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-casino-border bg-casino-bg/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-casino-accent to-emerald-500 flex items-center justify-center">
              <span className="text-casino-bg font-bold text-sm">x0</span>
            </div>
            <span className="font-bold text-casino-text tracking-tight hidden sm:block">Casino</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <Link
              href="/keno"
              className="px-3 py-1.5 rounded-lg text-sm text-casino-accent bg-casino-accent/10 font-semibold"
            >
              Keno
            </Link>
            {navItems.slice(1).map((item) => (
              <span
                key={item}
                className="px-3 py-1.5 rounded-lg text-sm text-casino-muted/40 cursor-not-allowed"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/keno"
              className="btn-primary text-sm py-2 px-4 flex items-center gap-2"
            >
              <Wallet className="w-4 h-4" />
              <span className="hidden sm:inline">Play Keno</span>
            </Link>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg border border-casino-border text-casino-muted"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden pb-3 space-y-1 border-t border-casino-border">
            <Link href="/keno" className="block px-3 py-2 text-sm text-casino-accent bg-casino-accent/5 rounded-lg">
              Keno
            </Link>
            {navItems.slice(1).map((item) => (
              <span key={item} className="block px-3 py-2 text-sm text-casino-muted/40">
                {item}
              </span>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
