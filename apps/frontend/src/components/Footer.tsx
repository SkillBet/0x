"use client";

import { ExternalLink, Globe, MessageCircle } from "lucide-react";
import { KENO_ADDRESS } from "@/lib/abi";

export function Footer() {
  return (
    <footer className="border-t border-casino-border py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-casino-accent to-emerald-500 flex items-center justify-center">
              <span className="text-casino-bg font-bold text-[10px]">x0</span>
            </div>
            <span className="text-sm font-semibold text-casino-text">Casino</span>
          </div>

          <div className="flex items-center gap-6">
            <a href={`https://sepolia.basescan.org/address/${KENO_ADDRESS}`} target="_blank" rel="noopener noreferrer" className="text-xs text-casino-muted hover:text-casino-text transition-colors">Contracts</a>
            <a href="#" className="text-xs text-casino-muted hover:text-casino-text transition-colors">Docs</a>
            <a href="#" className="text-xs text-casino-muted hover:text-casino-text transition-colors">GitHub</a>
            <a href="#" className="text-xs text-casino-muted hover:text-casino-text transition-colors">Terms</a>
          </div>

          <div className="flex items-center gap-3">
            <a href="#" className="p-2 rounded-lg border border-casino-border text-casino-muted hover:text-casino-text hover:border-casino-accent/30 transition-all"><ExternalLink className="w-4 h-4" /></a>
            <a href="#" className="p-2 rounded-lg border border-casino-border text-casino-muted hover:text-casino-text hover:border-casino-accent/30 transition-all"><Globe className="w-4 h-4" /></a>
            <a href="#" className="p-2 rounded-lg border border-casino-border text-casino-muted hover:text-casino-text hover:border-casino-accent/30 transition-all"><MessageCircle className="w-4 h-4" /></a>
          </div>
        </div>

        <p className="text-center text-xs text-casino-muted/50 mt-6">
          x0 Casino — Testnet only. Not for real money. Gambling carries risk.
        </p>
      </div>
    </footer>
  );
}
