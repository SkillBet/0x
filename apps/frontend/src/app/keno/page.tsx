"use client";

import { useState, useEffect, useCallback } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { KENO_ABI, KENO_ADDRESS } from "@/lib/abi";
import { formatEther } from "@/lib/utils";
import Header from "@/components/Header";

type GameState = "idle" | "confirming" | "waiting_drand" | "can_settle" | "settling" | "revealed";

const PRESETS = ["0.001", "0.005", "0.01", "0.05", "0.1"];

export default function KenoPage() {
  const { address, isConnected } = useAccount();
  const [pick, setPick] = useState<number | null>(null);
  const [betAmount, setBetAmount] = useState("0.01");
  const [selectedPreset, setSelectedPreset] = useState<string>("0.01");
  const [gameState, setGameState] = useState<GameState>("idle");
  const [currentBetId, setCurrentBetId] = useState<bigint | null>(null);
  const [drandRound, setDrandRound] = useState<number | null>(null);
  const [drandSignature, setDrandSignature] = useState<string | null>(null);
  const [result, setResult] = useState<{ won: boolean; number: number; payout: string } | null>(null);
  const [winAnimation, setWinAnimation] = useState(false);
  const [shake, setShake] = useState(false);
  const [ballNumber, setBallNumber] = useState<number | null>(null);
  const [ballSpinning, setBallSpinning] = useState(false);
  const [recentBets, setRecentBets] = useState<{ id: number; pick: number; result: number; won: boolean }[]>([]);
  const [liveDrandRound, setLiveDrandRound] = useState<number | null>(null);

  const { writeContract, data: hash, isPending: isWriting } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash, chainId: baseSepolia.id });

  const { data: claimable, refetch: refetchClaimable } = useReadContract({
    address: KENO_ADDRESS as `0x${string}`,
    abi: KENO_ABI,
    functionName: "claimable",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { writeContract: writeSettle } = useWriteContract();
  const { writeContract: writeClaim } = useWriteContract();

  // Poll Drand for latest round
  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch("https://api.drand.sh/public/latest");
        const data = await res.json();
        setLiveDrandRound(data.round);
      } catch {}
    };
    poll();
    const id = setInterval(poll, 15000);
    return () => clearInterval(id);
  }, []);

  // When bet is confirmed, start waiting for Drand
  useEffect(() => {
    if (isConfirmed && currentBetId !== null && drandRound) {
      setGameState("waiting_drand");
      // Poll Drand signature
      const poll = async () => {
        try {
          const res = await fetch(`https://api.drand.sh/public/${drandRound}`);
          if (res.ok) {
            const data = await res.json();
            setDrandSignature(data.signature);
            setGameState("can_settle");
            return true;
          }
        } catch {}
        return false;
      };
      const id = setInterval(async () => {
        const done = await poll();
        if (done) clearInterval(id);
      }, 5000);
      poll();
      return () => clearInterval(id);
    }
  }, [isConfirmed, currentBetId, drandRound]);

  const handlePlaceBet = useCallback(() => {
    if (!pick || !address) return;
    const amount = parseFloat(betAmount);
    if (isNaN(amount) || amount < 0.001 || amount > 0.1) return;

    const targetRound = liveDrandRound ? liveDrandRound + 2 : Math.floor(Date.now() / 30000) + 2;
    setDrandRound(targetRound);
    setGameState("confirming");

    writeContract({
      address: KENO_ADDRESS as `0x${string}`,
      abi: KENO_ABI,
      functionName: "placeBet",
      args: [pick],
      value: BigInt(Math.floor(amount * 1e18)),
      chainId: baseSepolia.id,
    });
  }, [pick, address, betAmount, liveDrandRound, writeContract]);

  useEffect(() => {
    if (isConfirmed && hash) {
      setGameState("waiting_drand");
    }
  }, [isConfirmed, hash]);

  // Handle settle
  const handleSettle = useCallback(() => {
    if (currentBetId === null || !drandRound || !drandSignature) return;
    setGameState("settling");
    setBallSpinning(true);

    const sigBytes = `0x${drandSignature}`;
    writeSettle({
      address: KENO_ADDRESS as `0x${string}`,
      abi: KENO_ABI,
      functionName: "settleBet",
      args: [currentBetId, BigInt(drandRound), sigBytes as `0x${string}`],
      chainId: baseSepolia.id,
    });
  }, [currentBetId, drandRound, drandSignature, writeSettle]);

  const handleClaim = useCallback(() => {
    if (!claimable || claimable <= 0n) return;
    writeClaim({
      address: KENO_ADDRESS as `0x${string}`,
      abi: KENO_ABI,
      functionName: "claimWinnings",
      args: [],
      chainId: baseSepolia.id,
    });
  }, [claimable, writeClaim]);

  const handleReset = () => {
    setGameState("idle");
    setPick(null);
    setBallNumber(null);
    setResult(null);
    setWinAnimation(false);
    setCurrentBetId(null);
    setDrandRound(null);
    setDrandSignature(null);
  };

  const handlePreset = (amount: string) => {
    setSelectedPreset(amount);
    setBetAmount(amount);
  };

  const payout = parseFloat(betAmount) * 35;
  const canBet = gameState === "idle" && pick !== null && parseFloat(betAmount) >= 0.001 && parseFloat(betAmount) <= 0.1;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl mx-auto px-4 w-full py-4 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4" style={{ height: "calc(100vh - 7rem)" }}>
          {/* Left: Pick */}
          <div className="lg:col-span-5 glass rounded-xl border border-casino-border p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-casino-muted uppercase tracking-wider">Pick</span>
              {pick && <button onClick={() => setPick(null)} className="text-[10px] text-casino-muted hover:text-casino-text transition-colors">Clear</button>}
            </div>
            <div className="grid grid-cols-5 gap-1.5 flex-1">
              {Array.from({ length: 40 }, (_, i) => i + 1).map((num) => {
                const isSelected = pick === num;
                const isWin = result && num === result.number && result.won;
                const isLoss = result && pick === num && num !== result.number;
                return (
                  <button
                    key={num}
                    onClick={() => { if (gameState === "idle") setPick(num); }}
                    disabled={gameState !== "idle"}
                    className={`aspect-square flex items-center justify-center rounded-lg text-xs font-mono font-bold border transition-all duration-150 ${
                      isWin
                        ? "bg-casino-accent text-casino-bg border-casino-accent glow-win animate-fade-in"
                        : isLoss
                          ? "bg-casino-loss/10 text-casino-loss/40 border-casino-loss/20"
                          : isSelected
                            ? "bg-casino-accent/15 text-casino-accent border-casino-accent"
                            : "bg-casino-elevated border-casino-border text-casino-muted hover:border-casino-accent/40 hover:text-casino-text"
                    } ${gameState !== "idle" ? "cursor-not-allowed opacity-70" : "cursor-pointer hover:scale-105"}`}
                    style={{ transform: isSelected ? "scale(1.05)" : "scale(1)" }}
                  >
                    {num.toString().padStart(2, "0")}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center: Draw */}
          <div className="lg:col-span-4 glass rounded-xl border border-casino-border p-4 flex flex-col items-center justify-center">
            <div className={`relative mb-4 ${shake ? "animate-shake" : ""}`}>
              <div className={`w-28 h-28 rounded-full bg-casino-elevated border-2 flex items-center justify-center transition-colors duration-300 ${
                gameState === "revealed" && result?.won
                  ? "border-casino-accent glow-win"
                  : gameState === "revealed" && !result?.won
                    ? "border-casino-loss/50"
                    : "border-casino-border"
              } ${ballSpinning ? "animate-ball-spin" : ""}`}>
                {ballNumber !== null ? (
                  <span className={`text-4xl font-mono font-bold ${
                    gameState === "revealed" && result?.won ? "text-casino-accent" :
                    gameState === "revealed" && !result?.won ? "text-casino-loss" : "text-casino-text"
                  }`}>
                    {ballNumber}
                  </span>
                ) : (
                  <span className="text-3xl text-casino-muted">...</span>
                )}
              </div>
            </div>

            <div className="text-center">
              {gameState === "idle" && <p className="text-xs text-casino-muted">Pick a number and place your bet</p>}
              {gameState === "confirming" && <p className="text-xs text-casino-accent">Confirming transaction...</p>}
              {gameState === "waiting_drand" && (
                <div>
                  <p className="text-xs text-casino-accent mb-1">Waiting for Drand round #{drandRound}</p>
                  <p className="text-[10px] text-casino-muted">Result determined in ~{drandRound ? Math.max(0, drandRound - Math.floor(Date.now() / 30000)) * 30 : 60}s</p>
                </div>
              )}
              {gameState === "can_settle" && (
                <div>
                  <p className="text-xs text-casino-muted mb-2">Drand signature ready</p>
                  <button
                    onClick={handleSettle}
                    className="px-4 py-2 rounded-lg bg-casino-accent text-casino-bg text-xs font-bold hover:opacity-90 transition-all"
                  >
                    Settle Bet
                  </button>
                </div>
              )}
              {gameState === "settling" && <p className="text-xs text-casino-accent">Settling...</p>}
              {gameState === "revealed" && (
                <div className="animate-fade-in">
                  <p className={`text-sm font-bold mb-1 ${result?.won ? "text-casino-accent" : "text-casino-loss"}`}>
                    {result?.won ? "You Won!" : "Not This Time"}
                  </p>
                  {result?.won && <p className="text-xs font-mono text-casino-accent">+{result.payout} ETH</p>}
                </div>
              )}
            </div>
          </div>

          {/* Right: Bet */}
          <div className="lg:col-span-3 glass rounded-xl border border-casino-border p-4 flex flex-col">
            <span className="text-xs font-semibold text-casino-muted uppercase tracking-wider mb-3">Bet</span>

            <div className="grid grid-cols-5 gap-1.5 mb-3">
              {PRESETS.map((amount) => (
                <button
                  key={amount}
                  onClick={() => handlePreset(amount)}
                  disabled={gameState !== "idle"}
                  className={`py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                    selectedPreset === amount
                      ? "bg-casino-accent/15 border-casino-accent text-casino-accent"
                      : "bg-casino-elevated border-casino-border text-casino-muted hover:border-casino-accent/40"
                  } ${gameState !== "idle" ? "opacity-50" : ""}`}
                >
                  {amount}
                </button>
              ))}
            </div>

            <div className="mb-3">
              <div className="text-[10px] text-casino-muted mb-1">Amount (ETH)</div>
              <input
                type="text"
                value={betAmount}
                onChange={(e) => { setBetAmount(e.target.value); setSelectedPreset(""); }}
                disabled={gameState !== "idle"}
                className="w-full px-3 py-2 rounded-lg bg-casino-elevated border border-casino-border text-casino-text text-sm font-mono focus:outline-none focus:border-casino-accent/50 transition-colors disabled:opacity-50"
              />
            </div>

            <div className="flex items-center justify-between mb-3 p-2 rounded-lg bg-casino-elevated/50">
              <span className="text-[10px] text-casino-muted">Win (35x)</span>
              <span className="text-sm font-mono font-bold text-casino-accent">{payout.toFixed(4)} ETH</span>
            </div>

            <button
              onClick={handlePlaceBet}
              disabled={!canBet}
              className={`w-full py-2.5 rounded-lg text-xs font-bold transition-all ${
                canBet
                  ? "bg-casino-accent text-casino-bg hover:opacity-90 active:scale-[0.98]"
                  : gameState !== "idle"
                    ? "bg-casino-elevated text-casino-muted cursor-not-allowed"
                    : !pick
                      ? "bg-casino-elevated text-casino-muted cursor-not-allowed"
                      : "bg-casino-elevated text-casino-muted cursor-not-allowed"
              }`}
            >
              {gameState === "idle"
                ? !pick
                  ? "Pick a Number"
                  : !isConnected
                    ? "Connect Wallet"
                    : "Place Bet"
                : gameState === "confirming" || gameState === "waiting_drand"
                  ? "Bet Placed"
                  : "Bet Placed"}
            </button>

            <div className="mt-auto pt-3 text-[10px] text-casino-muted text-center">
              2.5% edge · 35x payout · 1 in 40 odds
            </div>
          </div>

          {/* Bottom Row: Recent Bets + Drand Verification */}
          <div className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-4 mt-0">
            {/* Your Bets */}
            <div className="glass rounded-xl border border-casino-border p-3">
              <div className="text-[10px] font-semibold text-casino-muted uppercase tracking-wider mb-2">Your Bets</div>
              {recentBets.length === 0 ? (
                <p className="text-[10px] text-casino-muted">No bets yet</p>
              ) : (
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {recentBets.slice().reverse().map((bet) => (
                    <div key={bet.id} className="flex items-center gap-2 text-[11px]">
                      <span className={`font-mono font-bold ${bet.won ? "text-casino-accent" : "text-casino-loss"}`}>
                        #{bet.id}
                      </span>
                      <span className="text-casino-muted">→ {bet.pick}</span>
                      <span className="text-casino-muted">Result: {bet.result}</span>
                      <span className={`ml-auto font-semibold ${bet.won ? "text-casino-accent" : "text-casino-loss"}`}>
                        {bet.won ? "WIN" : "LOSS"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Drand Verification */}
            <div className="glass rounded-xl border border-casino-border p-3">
              <div className="text-[10px] font-semibold text-casino-muted uppercase tracking-wider mb-2">Drand Verification</div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-casino-muted">Round:</span>
                <span className="font-mono text-casino-text">{liveDrandRound || "—"}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] mb-2">
                <span className="text-casino-muted">Source:</span>
                <span className="text-casino-accent font-semibold">League of Entropy</span>
              </div>
              <p className="text-[10px] text-casino-muted leading-relaxed">
                Every random number comes from Drand, a public randomness beacon run by 12+ independent organizations (Cloudflare, EPFL, UCL, and others). No one can predict or manipulate the outcome.
              </p>
              <a
                href={liveDrandRound ? `https://drand.love/round/${liveDrandRound}` : "https://drand.love"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-[10px] text-casino-accent hover:underline"
              >
                Verify independently →
              </a>
            </div>
          </div>
        </div>

        {/* Claim button */}
        {claimable && claimable > 0n && (
          <div className="fixed bottom-6 right-6 z-50">
            <button
              onClick={handleClaim}
              className="glass-strong px-5 py-2.5 rounded-xl border border-casino-accent/30 text-casino-accent text-xs font-bold glow-accent hover:border-casino-accent/60 transition-all animate-pulse-glow"
            >
              Claim {formatEther(claimable)} ETH
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
