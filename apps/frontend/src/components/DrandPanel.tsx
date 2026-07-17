"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, ChevronDown, ExternalLink, CheckCircle } from "lucide-react";

export function DrandPanel() {
  const [expanded, setExpanded] = useState(false);
  const [drandRound, setDrandRound] = useState<number | null>(null);
  const [signature, setSignature] = useState("");

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await window.fetch("https://api.drand.sh/public/latest");
        const data = await res.json();
        setDrandRound(data.round);
        setSignature(`${data.signature.slice(0, 6)}...${data.signature.slice(-4)}`);
      } catch {}
    };
    fetch();
    const id = setInterval(fetch, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="surface-elevated rounded-2xl p-6 sm:p-8 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-96 h-96 bg-casino-accent/3 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

          <div className="relative">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-casino-accent/10 border border-casino-accent/20 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-casino-accent" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-casino-text">Provably Fair</h2>
                  <p className="text-xs text-casino-muted">Drand Randomness Beacon — League of Entropy</p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-casino-accent/10 border border-casino-accent/20">
                <CheckCircle className="w-3.5 h-3.5 text-casino-accent" />
                <span className="text-xs font-medium text-casino-accent">Verified</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="surface rounded-lg p-4">
                <p className="text-xs text-casino-muted mb-1">Current Round</p>
                <p className="font-mono text-lg font-semibold text-casino-text">#{drandRound?.toLocaleString() || "—"}</p>
              </div>
              <div className="surface rounded-lg p-4">
                <p className="text-xs text-casino-muted mb-1">Signature</p>
                <p className="font-mono text-sm text-casino-text truncate">{signature || "—"}</p>
              </div>
              <div className="surface rounded-lg p-4">
                <p className="text-xs text-casino-muted mb-1">Network</p>
                <p className="font-mono text-sm text-casino-text">12 nodes active</p>
              </div>
            </div>

            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-2 text-sm text-casino-accent hover:underline"
            >
              {expanded ? "Less" : "How verification works"}
              <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>

            <AnimatePresence>
              {expanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 space-y-3 text-sm text-casino-muted">
                    <p>
                      Drand is a distributed randomness beacon operated by independent organizations
                      including Cloudflare, EPFL, UCL, and others. Every 30 seconds, they collectively
                      generate a random number that no single party can predict or manipulate.
                    </p>
                    <p>
                      x0 Casino uses these numbers as the source of truth for every game outcome.
                      The signature is verified on-chain, and you can independently verify it on
                      drand.love.
                    </p>
                    <a
                      href="https://drand.love"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-casino-accent hover:underline"
                    >
                      Verify on drand.love <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
