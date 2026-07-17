# Base Sepolia deployment

1. Create a **VRF v2.5 subscription** at [VRF Subscription Manager](https://vrf.chain.link), select Base Sepolia, and fund it with test LINK. Base Sepolia’s coordinator is `0x5C210eF41CD1a72de73bF76eC39637bB0d3d7BEE` and its 30 gwei key hash is `0x9e1344a1247c8a1785d0a4681a27152bffdb43666ae5bf7d14d24a5efd44bf71` ([Chainlink supported networks](https://docs.chain.link/vrf/v2-5/supported-networks)).
2. Copy `packages/contracts/.env.example` to `packages/contracts/.env`, fill the subscription ID and a fresh testnet-only private key.
3. Deploy:

```powershell
cd packages/contracts
$env:PATH = "$HOME\.foundry\bin;$env:PATH"
forge script script/DeployKeno.s.sol:DeployKeno --rpc-url $env:BASE_SEPOLIA_RPC_URL --broadcast --private-key $env:PRIVATE_KEY
```

4. Add the printed Keno contract address as a **consumer** in that same VRF subscription. Chainlink rejects requests until this is done.
5. Copy `apps/frontend/.env.example` to `apps/frontend/.env.local`, set `NEXT_PUBLIC_KENO_ADDRESS` to the deployment address, then run:

```powershell
cd apps/frontend
pnpm dev
```

Open `http://localhost:3000`, connect a Base Sepolia wallet, and use faucet-only ETH. VRF callbacks can take several minutes; the UI polls settlement events and updates automatically.
