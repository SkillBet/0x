import { getAddress } from "viem";
export const kenoAddress = getAddress(process.env.NEXT_PUBLIC_KENO_ADDRESS ?? "0x0000000000000000000000000000000000000000");
export const kenoAbi = [
  { type: "function", name: "placeBet", stateMutability: "payable", inputs: [{ name: "selection", type: "uint8" }], outputs: [{ name: "requestId", type: "uint256" }] },
  { type: "function", name: "claim", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "claimable", stateMutability: "view", inputs: [{ name: "player", type: "address" }], outputs: [{ name: "amount", type: "uint256" }] },
  { type: "function", name: "totalClaimable", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "event", name: "BetSettled", inputs: [{ indexed: true, name: "requestId", type: "uint256" }, { indexed: false, name: "drawnNumber", type: "uint8" }, { indexed: false, name: "won", type: "bool" }, { indexed: false, name: "payout", type: "uint256" }], anonymous: false },
] as const;
