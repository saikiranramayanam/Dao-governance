// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/governance/TimelockController.sol";

/**
 * @title DAOTimelock
 * @notice Timelock contract that enforces a delay on all governance executions.
 *         This contract will be owned and controlled by the Governor.
 */
contract DAOTimelock is TimelockController {
    /**
     * @param minDelay Minimum delay (in seconds) before execution
     * @param proposers Addresses allowed to propose actions (Governor)
     * @param executors Addresses allowed to execute actions (Governor or anyone)
     * @param admin Initial admin (will be revoked after setup)
     */
    constructor(
        uint256 minDelay,
        address[] memory proposers,
        address[] memory executors,
        address admin
    ) TimelockController(minDelay, proposers, executors, admin) {}
}
