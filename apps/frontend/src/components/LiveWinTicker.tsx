"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface Win {
  id: number;
  address: string;
  game: string;
  amount: string;
  won: boolean;
}

const mockWins: Win[] = [
  { id: 1, address: "0x71...3a2", game: "Keno", amount: "0.35", won: true },
  { id: 2, address: "0x8f...b1c", game: "Dice", amount: "1.20", won: true },
  { id: 3, address: "0x3d...e4f", game: "Coin", amount: "0.05", won: false },
  { id: 4, address: "0x9a...2b3", game: "Keno", amount: "2.80", won: true },
  { id: 5, address: "0x4c...7d8", game: "Roulette", amount: "0.12", won: false },
  { id: 6, address: "0x2e...5f6", game: "Crash", amount: "5.50", won: true },
  { id: 7, address: "0x6b...9a1", game: "Keno", amount: "0.08", won: false },
  { id: 8, address: "0x1d...4c5", game: "Dice", amount: "0.90", won: true },
];

function WinItem({ win }: { win: Win }) {
  return (
    <div className="flex items-center gap-3 px-4 py-2 whitespace-nowrap">
      <span className="font-mono text-xs text-casino-muted">{win.address}</span>
      <span className="text-xs text-casino-muted">{win.game}</span>
      <span className={cn("font-mono text-sm font-semibold", win.won ? "text-casino-accent" : "text-casino-loss")}>
        {win.won ? "+" : "-"}{win.amount} ETH
      </span>
    </div>
  );
}

export function LiveWinTicker() {
  const [wins, setWins] = useState<Win[]>(mockWins);

  useEffect(() => {
    const interval = setInterval(() => {
      const newWin: Win = {
        id: Date.now(),
        address: `0x${Math.random().toString(16).slice(2, 4)}...${Math.random().toString(16).slice(2, 5)}`,
        game: ["Keno", "Dice", "Coin", "Crash"][Math.floor(Math.random() * 4)],
        amount: (Math.random() * 2).toFixed(2),
        won: Math.random() > 0.4,
      };
      setWins(prev => [newWin, ...prev].slice(0, 12));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="border-y border-casino-border bg-casino-surface overflow-hidden">
      <div className="flex items-center">
        <div className="px-4 py-2 border-r border-casino-border bg-casino-elevated">
          <span className="text-xs font-semibold text-casino-accent uppercase tracking-wider">Live</span>
        </div>
        <div className="flex-1 overflow-hidden relative">
          <div className="flex ticker">
            {[...wins, ...wins].map((win, i) => (
              <WinItem key={`${win.id}-${i}`} win={win} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
