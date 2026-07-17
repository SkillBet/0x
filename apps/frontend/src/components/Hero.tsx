"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Shield, Zap, Eye } from "lucide-react";
import Link from "next/link";
import { Coin3D } from "./three/Coin3D";

export function Hero() {
  const [isFlipping, setIsFlipping] = useState(false);
  const [result, setResult] = useState<"heads" | "tails" | null>(null);

  const handleFlip = () => {
    if (isFlipping) return;
    setIsFlipping(true);
    setResult(null);
    setTimeout(() => {
      setResult(Math.random() > 0.5 ? "heads" : "tails");
      setIsFlipping(false);
    }, 2000);
  };

  return (
    <section className="relative pt-24 pb-16 overflow-hidden">
      <div className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-casino-accent/20 bg-casino-accent/5 mb-6">
              <div className="w-1.5 h-1.5 rounded-full bg-casino-accent animate-pulse" />
              <span className="text-xs font-medium text-casino-accent">Testnet Live</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[0.95] mb-6">
              The house
              <span className="block text-gradient">doesn&apos;t exist</span>
            </h1>

            <p className="text-lg text-casino-muted leading-relaxed mb-8 max-w-md">
              Fully decentralized casino on Base. No operator. No admin keys.
              Every roll verifiable via Drand randomness beacon.
            </p>

            <div className="flex items-center gap-4 mb-10">
              <Link href="/keno" className="btn-primary flex items-center gap-2 text-base">
                Play Keno
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#how-it-works" className="btn-secondary text-sm">
                How it works
              </a>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <TrustPill icon={<Shield className="w-3.5 h-3.5" />} text="Immutable" />
              <TrustPill icon={<Zap className="w-3.5 h-3.5" />} text="Drand VRF" />
              <TrustPill icon={<Eye className="w-3.5 h-3.5" />} text="Open Source" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="relative"
          >
            <div className="surface-elevated rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-casino-accent/5 rounded-full blur-3xl" />
              <Coin3D isFlipping={isFlipping} result={result} />
              <div className="text-center mt-4">
                <button
                  onClick={handleFlip}
                  className="btn-secondary text-sm py-2 px-6"
                  disabled={isFlipping}
                >
                  {isFlipping ? "Flipping..." : result ? `Landed: ${result}` : "Try a Flip"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function TrustPill({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-casino-border bg-casino-surface">
      <span className="text-casino-accent">{icon}</span>
      <span className="text-xs text-casino-muted font-medium">{text}</span>
    </div>
  );
}
