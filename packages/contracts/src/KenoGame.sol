// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

contract KenoGame {
    error InvalidPick();
    error InvalidAmount();
    error AlreadySettled();
    error RoundAlreadyUsed();
    error RoundTooEarly();
    error NothingToClaim();
    error TransferFailed();

    uint8 public constant BOARD_SIZE = 40;
    uint256 public constant MIN_BET = 0.001 ether;
    uint256 public constant MAX_BET = 0.1 ether;
    uint256 public constant PAYOUT_MULTIPLIER = 35;
    uint256 public constant DRAND_INTERVAL = 30;

    struct Bet {
        address player;
        uint8 pick;
        uint96 amount;
        uint64 drandRound;
        bool settled;
        bool won;
        bool claimed;
    }

    uint256 public betCounter;
    mapping(uint256 => Bet) public bets;
    mapping(uint256 => bool) public roundUsed;
    mapping(address => uint256) public claimable;

    event BetPlaced(uint256 indexed betId, address indexed player, uint8 pick, uint256 amount, uint256 drandRound);
    event BetSettled(uint256 indexed betId, uint8 result, bool won, uint256 payout, uint256 drandRound);
    event WinningsClaimed(address indexed player, uint256 amount);

    function placeBet(uint8 pick) external payable returns (uint256) {
        if (pick < 1 || pick > BOARD_SIZE) revert InvalidPick();
        if (msg.value < MIN_BET || msg.value > MAX_BET) revert InvalidAmount();

        uint64 targetRound = uint64((block.timestamp / DRAND_INTERVAL) + 2);

        unchecked { betCounter++; }

        bets[betCounter] = Bet({
            player: msg.sender,
            pick: pick,
            amount: uint96(msg.value),
            drandRound: targetRound,
            settled: false,
            won: false,
            claimed: false
        });

        emit BetPlaced(betCounter, msg.sender, pick, msg.value, targetRound);
        return betCounter;
    }

    function settleBet(uint256 betId, uint256 drandRound, bytes calldata signature) external {
        Bet storage bet = bets[betId];
        if (bet.settled) revert AlreadySettled();
        if (roundUsed[drandRound]) revert RoundAlreadyUsed();
        if (drandRound < bet.drandRound) revert RoundTooEarly();

        roundUsed[drandRound] = true;
        bet.drandRound = uint64(drandRound);

        uint256 randomness = uint256(keccak256(signature));
        uint8 result = uint8(randomness % BOARD_SIZE) + 1;

        bet.settled = true;
        bet.won = (result == bet.pick);

        uint256 payout;
        if (bet.won) {
            payout = uint256(bet.amount) * PAYOUT_MULTIPLIER;
            claimable[bet.player] += payout;
        }

        emit BetSettled(betId, result, bet.won, payout, drandRound);
    }

    function claimWinnings() external {
        uint256 amount = claimable[msg.sender];
        if (amount == 0) revert NothingToClaim();
        claimable[msg.sender] = 0;
        (bool sent,) = msg.sender.call{ value: amount }("");
        if (!sent) revert TransferFailed();
        emit WinningsClaimed(msg.sender, amount);
    }

    receive() external payable {}
}
