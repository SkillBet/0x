"use client";

import { motion } from "framer-motion";
import { Hash, Lock, Radio, Wallet } from "lucide-react";

const steps = [
  { num: "01", icon: <Wallet className="w-5 h-5" />, title: "Connect Wallet", desc: "Use any Web3 wallet on Base. No signup, no KYC." },
  { num: "02", icon: <Hash className="w-5 h-5" />, title: "Place Your Bet", desc: "Pick a number, set your amount. Bet is locked on-chain instantly." },
  { num: "03", icon: <Radio className="w-5 h-5" />, title: "Drand Randomness", desc: "The Drand beacon generates a number no one can predict or manipulate." },
  { num: "04", icon: <Lock className="w-5 h-5" />, title: "Instant Payout", desc: "Win? Claim your payout. All verifiable on Basescan." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 border-y border-casino-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-casino-text mb-2">How It Works</h2>
          <p className="text-sm text-casino-muted">No trust required. Just math and cryptography.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="surface rounded-xl p-5 relative"
            >
              <span className="absolute top-4 right-4 text-xs font-mono text-casino-muted/30">{step.num}</span>
              <div className="w-10 h-10 rounded-lg bg-casino-accent/10 border border-casino-accent/20 flex items-center justify-center text-casino-accent mb-4">
                {step.icon}
              </div>
              <h3 className="text-sm font-semibold text-casino-text mb-1">{step.title}</h3>
              <p className="text-xs text-casino-muted leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
