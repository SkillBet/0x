// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import { Test } from "forge-std/Test.sol";
import { KenoGame } from "../src/KenoGame.sol";

contract KenoGameTest is Test {
    KenoGame internal game;
    address internal player = makeAddr("player");

    function setUp() public {
        game = new KenoGame();
        vm.deal(address(game), 100 ether);
        vm.deal(player, 10 ether);
    }

    function test_PlaceBet() public {
        vm.prank(player);
        uint256 betId = game.placeBet{ value: 0.01 ether }(7);
        (address betPlayer, uint8 pick,, uint64 drandRound, bool settled,,) = game.bets(betId);
        assertEq(betPlayer, player);
        assertEq(pick, 7);
        assertEq(settled, false);
        assertGt(drandRound, 0);
    }

    function test_RevertInvalidPick() public {
        vm.prank(player);
        vm.expectRevert(KenoGame.InvalidPick.selector);
        game.placeBet{ value: 0.01 ether }(0);
        vm.expectRevert(KenoGame.InvalidPick.selector);
        game.placeBet{ value: 0.01 ether }(41);
    }

    function test_RevertInvalidAmount() public {
        vm.prank(player);
        vm.expectRevert(KenoGame.InvalidAmount.selector);
        game.placeBet{ value: 0.0001 ether }(1);
        vm.expectRevert(KenoGame.InvalidAmount.selector);
        game.placeBet{ value: 1 ether }(1);
    }

    function test_SettleBetWin() public {
        vm.prank(player);
        uint256 betId = game.placeBet{ value: 0.01 ether }(7);
        (,, uint96 amount,,, ,) = game.bets(betId);

        uint256 drandRound = (block.timestamp / 30) + 2;
        bytes memory sig = abi.encodePacked(hex"abcd");

        uint256 expectedRandomness = uint256(keccak256(sig));
        uint8 expectedResult = uint8(expectedRandomness % 40) + 1;
        bool expectWin = (expectedResult == 7);
        uint256 expectedPayout = expectWin ? uint256(amount) * 35 : 0;

        vm.warp(block.timestamp + 60);
        game.settleBet(betId, drandRound, sig);

        (,,,, bool settled, bool won,) = game.bets(betId);
        assertTrue(settled);
        assertEq(won, expectWin);
        assertEq(game.claimable(player), expectedPayout);
    }

    function test_SettleBetAndClaim() public {
        vm.prank(player);
        uint256 betId = game.placeBet{ value: 0.01 ether }(1);

        uint256 drandRound = (block.timestamp / 30) + 2;
        bytes memory sig = new bytes(1);
        sig[0] = 0;

        vm.warp(block.timestamp + 60);
        game.settleBet(betId, drandRound, sig);

        vm.prank(player);
        if (game.claimable(player) > 0) {
            game.claimWinnings();
            assertEq(game.claimable(player), 0);
        } else {
            vm.expectRevert(KenoGame.NothingToClaim.selector);
            game.claimWinnings();
        }
    }

    function test_RevertDoubleSettle() public {
        vm.prank(player);
        uint256 betId = game.placeBet{ value: 0.01 ether }(7);
        uint256 drandRound = (block.timestamp / 30) + 2;

        vm.warp(block.timestamp + 60);
        game.settleBet(betId, drandRound, hex"abcd");
        vm.expectRevert(KenoGame.AlreadySettled.selector);
        game.settleBet(betId, drandRound, hex"abcd");
    }

    function test_RevertRoundReuse() public {
        vm.prank(player);
        uint256 betId1 = game.placeBet{ value: 0.01 ether }(7);
        vm.prank(player);
        uint256 betId2 = game.placeBet{ value: 0.01 ether }(3);

        uint256 drandRound = (block.timestamp / 30) + 2;
        vm.warp(block.timestamp + 60);
        game.settleBet(betId1, drandRound, hex"abcd");
        vm.expectRevert(KenoGame.RoundAlreadyUsed.selector);
        game.settleBet(betId2, drandRound, hex"abcd");
    }

    function test_RevertRoundTooEarly() public {
        vm.prank(player);
        uint256 betId = game.placeBet{ value: 0.01 ether }(7);
        uint256 currentRound = block.timestamp / 30;
        vm.expectRevert(KenoGame.RoundTooEarly.selector);
        game.settleBet(betId, currentRound, hex"abcd");
    }

    function test_DoubleClaimReverts() public {
        vm.prank(player);
        uint256 betId = game.placeBet{ value: 0.01 ether }(1);
        uint256 drandRound = (block.timestamp / 30) + 2;

        bytes memory sig = new bytes(1);
        sig[0] = 0;
        vm.warp(block.timestamp + 60);
        game.settleBet(betId, drandRound, sig);

        vm.prank(player);
        if (game.claimable(player) > 0) {
            game.claimWinnings();
            vm.expectRevert(KenoGame.NothingToClaim.selector);
            game.claimWinnings();
        }
    }

    function testFuzz_RandomOutcome(uint8 pick, uint8 seed) public {
        vm.assume(pick >= 1 && pick <= 40);
        vm.deal(player, 10 ether);

        vm.prank(player);
        uint256 betId = game.placeBet{ value: 0.01 ether }(pick);

        uint256 drandRound = (block.timestamp / 30) + 2;
        bytes memory sig = abi.encodePacked(seed);

        vm.warp(block.timestamp + 60);
        game.settleBet(betId, drandRound, sig);

        (,,,, bool settled,,) = game.bets(betId);
        assertTrue(settled);
    }

    function testFuzz_MultipleBets() public {
        for (uint8 i = 0; i < 5; i++) {
            address p = address(uint160(i + 100));
            vm.deal(p, 1 ether);
            vm.prank(p);
            game.placeBet{ value: 0.01 ether }((i % 40) + 1);
        }
        uint256 drandRound = (block.timestamp / 30) + 2;
        vm.warp(block.timestamp + 60);

        for (uint256 i = 1; i <= 5; i++) {
            bytes memory sig = abi.encodePacked(uint8(i));
            game.settleBet(i, drandRound + i, sig);
        }
        assertEq(game.betCounter(), 5);
    }

    function invariant_BalanceCoversClaimable() public view {
        assertGe(address(game).balance, game.claimable(player));
    }
}
