"use client";

import { useAccount, useConnect, useDisconnect, useBalance } from "wagmi";
import { injected } from "wagmi/connectors";
import { usePathname } from "next/navigation";
import Link from "next/link";

const NAV = [
  { href: "/", label: "KENO" },
  { href: "#", label: "DICE" },
  { href: "#", label: "COIN" },
  { href: "#", label: "ROULETTE" },
  { href: "#", label: "SLOTS" },
  { href: "#", label: "CRASH" },
];

export default function Header() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();
  const { data: balance } = useBalance({ address });
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 glass-strong border-b border-casino-border">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-casino-accent flex items-center justify-center">
              <span className="text-casino-bg font-bold text-xs">x</span>
            </div>
            <span className="font-bold text-base text-casino-text">x0</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider transition-all ${
                    isActive
                      ? "text-casino-accent bg-casino-accent/10"
                      : item.href === "#"
                        ? "text-casino-muted/40 cursor-not-allowed"
                        : "text-casino-muted hover:text-casino-text hover:bg-casino-elevated"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {isConnected && (
            <span className="text-xs font-mono text-casino-muted">
              {balance ? `${(Number(balance.value) / 10 ** balance.decimals).toFixed(2)} ETH` : "—"}
            </span>
          )}

          {isConnected ? (
            <button
              onClick={() => disconnect()}
              className="text-xs font-mono text-casino-muted bg-casino-elevated px-2.5 py-1.5 rounded-lg border border-casino-border hover:text-casino-loss transition-colors"
            >
              {address?.slice(0, 4)}...{address?.slice(-2)}
            </button>
          ) : (
            <button
              onClick={() => connect({ connector: injected() })}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-casino-accent text-casino-bg hover:opacity-90 transition-all"
            >
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
