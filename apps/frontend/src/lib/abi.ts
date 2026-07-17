import { getAddress } from "viem";

export const KENO_ADDRESS = getAddress(
  process.env.NEXT_PUBLIC_KENO_ADDRESS ?? "0x0000000000000000000000000000000000000000"
);

export const KENO_ABI = [
  {
    type: "function",
    name: "placeBet",
    stateMutability: "payable",
    inputs: [{ name: "pick", type: "uint8" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "settleBet",
    stateMutability: "nonpayable",
    inputs: [
      { name: "betId", type: "uint256" },
      { name: "drandRound", type: "uint256" },
      { name: "signature", type: "bytes" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "claimWinnings",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },
  {
    type: "function",
    name: "claimable",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "bets",
    stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "player", type: "address" },
      { name: "pick", type: "uint8" },
      { name: "amount", type: "uint96" },
      { name: "drandRound", type: "uint64" },
      { name: "settled", type: "bool" },
      { name: "won", type: "bool" },
      { name: "claimed", type: "bool" },
    ],
  },
  {
    type: "function",
    name: "betCounter",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "event",
    name: "BetPlaced",
    inputs: [
      { indexed: true, name: "betId", type: "uint256" },
      { indexed: true, name: "player", type: "address" },
      { indexed: false, name: "pick", type: "uint8" },
      { indexed: false, name: "amount", type: "uint256" },
      { indexed: false, name: "drandRound", type: "uint256" },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "BetSettled",
    inputs: [
      { indexed: true, name: "betId", type: "uint256" },
      { indexed: false, name: "result", type: "uint8" },
      { indexed: false, name: "won", type: "bool" },
      { indexed: false, name: "payout", type: "uint256" },
      { indexed: false, name: "drandRound", type: "uint256" },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "WinningsClaimed",
    inputs: [
      { indexed: true, name: "player", type: "address" },
      { indexed: false, name: "amount", type: "uint256" },
    ],
    anonymous: false,
  },
] as const;
