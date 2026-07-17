"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Stat {
  label: string;
  value: string;
  prefix?: string;
  suffix?: string;
}

const stats: Stat[] = [
  { label: "Bankroll", value: "142.5", suffix: " ETH" },
  { label: "Total Bets", value: "12,847" },
  { label: "House Edge", value: "2.5", suffix: "%" },
  { label: "Avg Settlement", value: "~45", suffix: "s" },
];

function AnimatedNumber({ value }: { value: string }) {
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    const num = parseFloat(value.replace(/,/g, ""));
    if (isNaN(num)) { setDisplay(value); return; }
    const duration = 1500;
    const steps = 30;
    const increment = num / steps;
    let current = 0;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      current = Math.min(num, increment * step);
      if (value.includes(",")) setDisplay(Math.floor(current).toLocaleString());
      else setDisplay(current.toFixed(value.includes(".") ? 1 : 0));
      if (step >= steps) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return <span>{display}</span>;
}

export function StatsBar() {
  return (
    <section className="py-8 border-y border-casino-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="text-center"
            >
              <p className="text-2xl sm:text-3xl font-bold font-mono text-casino-text">
                {stat.prefix}<AnimatedNumber value={stat.value} />{stat.suffix}
              </p>
              <p className="text-xs text-casino-muted mt-1 uppercase tracking-wider">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
