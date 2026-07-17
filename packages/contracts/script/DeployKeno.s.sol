// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import { Script } from "forge-std/Script.sol";
import { KenoGame } from "../src/KenoGame.sol";

contract DeployKeno is Script {
    function run() external returns (KenoGame game) {
        uint256 bankroll = vm.envUint("INITIAL_BANKROLL_WEI");
        vm.startBroadcast();
        game = new KenoGame();
        if (bankroll > 0) {
            (bool funded,) = address(game).call{ value: bankroll }("");
            require(funded, "bankroll funding failed");
        }
        vm.stopBroadcast();
    }
}
