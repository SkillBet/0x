"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, CircleDot, Dices, Coins, Circle, TrendingUp, Diamond } from "lucide-react";
import Link from "next/link";

interface Game {
  name: string;
  icon: React.ReactNode;
  edge: string;
  maxWin: string;
  color: string;
  live: boolean;
  href: string;
}

const games: Game[] = [
  { name: "Keno", icon: <CircleDot className="w-6 h-6" />, edge: "2.5%", maxWin: "35x", color: "#00d4aa", live: true, href: "/keno" },
  { name: "Dice", icon: <Dices className="w-6 h-6" />, edge: "1.0%", maxWin: "99x", color: "#00a8ff", live: false, href: "#" },
  { name: "Coin Flip", icon: <Coins className="w-6 h-6" />, edge: "1.0%", maxWin: "1.98x", color: "#ffd700", live: false, href: "#" },
  { name: "Roulette", icon: <Circle className="w-6 h-6" />, edge: "2.7%", maxWin: "36x", color: "#ff4d6d", live: false, href: "#" },
  { name: "Crash", icon: <TrendingUp className="w-6 h-6" />, edge: "1.0%", maxWin: "∞", color: "#a78bfa", live: false, href: "#" },
  { name: "Slots", icon: <Diamond className="w-6 h-6" />, edge: "3.0%", maxWin: "1000x", color: "#ec4899", live: false, href: "#" },
];

function InnerCard({ game }: { game: Game }) {
  const content = (
    <>
      <div className="aspect-[4/3] relative overflow-hidden bg-casino-elevated">
        <div className="game-card-preview absolute inset-0 flex items-center justify-center"
          style={{ background: `linear-gradient(135deg, ${game.color}10, ${game.color}05)` }}
        >
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ background: `${game.color}15`, color: game.color }}
          >
            {game.icon}
          </div>
        </div>

        {game.live && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2 py-1 rounded-full bg-casino-accent/20 border border-casino-accent/30">
            <div className="w-1.5 h-1.5 rounded-full bg-casino-accent animate-pulse" />
            <span className="text-[10px] font-semibold text-casino-accent uppercase">Live</span>
          </div>
        )}

        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="text-sm font-semibold text-white">{game.live ? "Play →" : "Coming Soon"}</span>
        </div>
      </div>

      <div className="p-3">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-sm font-semibold text-casino-text">{game.name}</h3>
          <span className="text-xs font-mono text-casino-accent">{game.maxWin}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-casino-muted">Edge {game.edge}</span>
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: game.color }} />
        </div>
      </div>
    </>
  );

  if (game.live) {
    return <Link href={game.href}>{content}</Link>;
  }
  return <div>{content}</div>;
}

export function GameGrid() {
  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-casino-text">Games</h2>
            <p className="text-sm text-casino-muted mt-1">All on-chain. All verifiable.</p>
          </div>
          <span className="text-sm text-casino-accent flex items-center gap-1 opacity-60">
            View All <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {games.map((game, i) => (
              <motion.div
                key={game.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="game-card group"
              >
                <InnerCard game={game} />
              </motion.div>
            ))}
        </div>
      </div>
    </section>
  );
}
