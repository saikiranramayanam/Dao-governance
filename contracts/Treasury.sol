// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Treasury
 * @notice DAO-controlled treasury contract.
 * @dev Ownership MUST be transferred to TimelockController.
 */
contract Treasury is Ownable {
    /*//////////////////////////////////////////////////////////////
                                EVENTS
    //////////////////////////////////////////////////////////////*/
    event FundsReleased(address indexed to, uint256 amount);
    event FundsReceived(address indexed from, uint256 amount);

    /*//////////////////////////////////////////////////////////////
                              CONSTRUCTOR
    //////////////////////////////////////////////////////////////*/
    constructor(address timelock) {
        require(timelock != address(0), "Invalid timelock");
        _transferOwnership(timelock);
    }

    /*//////////////////////////////////////////////////////////////
                           RECEIVE / FALLBACK
    //////////////////////////////////////////////////////////////*/
    receive() external payable {
        emit FundsReceived(msg.sender, msg.value);
    }

    /*//////////////////////////////////////////////////////////////
                         GOVERNED FUNCTION
    //////////////////////////////////////////////////////////////*/
    /**
     * @notice Releases ETH from treasury
     * @dev Callable ONLY via Timelock → Governor execution
     */
    function releaseFunds(address payable recipient, uint256 amount)
        external
        onlyOwner
    {
        require(recipient != address(0), "Invalid recipient");
        require(address(this).balance >= amount, "Insufficient balance");

        recipient.transfer(amount);
        emit FundsReleased(recipient, amount);
    }

    /*//////////////////////////////////////////////////////////////
                              VIEW
    //////////////////////////////////////////////////////////////*/
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
