// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title MiniQuizManager
 * @notice Manages quiz entry fees and reward payouts for the MiniQuiz game
 * @dev Uses signature verification to prevent unauthorized payouts
 */
contract MiniQuizManager is Ownable, ReentrancyGuard {
    using ECDSA for bytes32;
    using MessageHashUtils for bytes32;

    // cUSD token contract
    IERC20 public immutable cUSD;

    // Authorized backend signer
    address public backendSigner;

    // Entry fee amount (0.01 cUSD = 10^16 wei)
    uint256 public entryFee = 10_000_000_000_000_000; // 0.01 cUSD

    // Maximum payout (0.05 cUSD)
    uint256 public constant MAX_PAYOUT = 50_000_000_000_000_000; // 0.05 cUSD

    // Mapping to prevent double payouts
    mapping(bytes32 => bool) public usedQuizHashes;

    // Mapping to track user entry payments
    mapping(address => uint256) public totalEntriesPaid;

    // Events
    event EntryPaid(address indexed player, uint256 amount, uint256 timestamp);
    event PayoutExecuted(
        address indexed player,
        uint256 amount,
        bytes32 quizHash,
        uint256 timestamp
    );
    event RewardDeposited(address indexed from, uint256 amount);
    event EntryFeeUpdated(uint256 newFee);
    event BackendSignerUpdated(address newSigner);
    event FundsWithdrawn(address indexed to, uint256 amount);

    /**
     * @notice Constructor
     * @param _cUSD Address of the cUSD token contract
     * @param _backendSigner Address authorized to sign payout requests
     */
    constructor(address _cUSD, address _backendSigner) Ownable(msg.sender) {
        require(_cUSD != address(0), "Invalid cUSD address");
        require(_backendSigner != address(0), "Invalid signer address");

        cUSD = IERC20(_cUSD);
        backendSigner = _backendSigner;
    }

    /**
     * @notice Pay entry fee to start a quiz
     * @dev Transfers entry fee from player to contract
     */
    function payEntry() external nonReentrant {
        require(entryFee > 0, "Entry fee not set");

        // Transfer entry fee from player to contract
        bool success = cUSD.transferFrom(msg.sender, address(this), entryFee);
        require(success, "Entry fee transfer failed");

        totalEntriesPaid[msg.sender] += entryFee;

        emit EntryPaid(msg.sender, entryFee, block.timestamp);
    }

    /**
     * @notice Execute payout to player with backend signature verification
     * @param player Address of the player receiving payout
     * @param amount Reward amount in cUSD wei
     * @param quizId Unique quiz session identifier
     * @param timestamp When the quiz was completed
     * @param signature Backend signature authorizing this payout
     */
    function executePayout(
        address player,
        uint256 amount,
        bytes32 quizId,
        uint256 timestamp,
        bytes memory signature
    ) external nonReentrant {
        require(player != address(0), "Invalid player address");
        require(amount > 0 && amount <= MAX_PAYOUT, "Invalid payout amount");
        require(timestamp <= block.timestamp, "Invalid timestamp");
        require(
            block.timestamp - timestamp <= 1 hours,
            "Payout request expired"
        );

        // Create unique hash for this quiz session
        bytes32 quizHash = keccak256(
            abi.encodePacked(player, amount, quizId, timestamp)
        );

        // Prevent double payouts
        require(!usedQuizHashes[quizHash], "Payout already claimed");

        // Verify backend signature
        bytes32 messageHash = quizHash.toEthSignedMessageHash();
        address recoveredSigner = messageHash.recover(signature);
        require(recoveredSigner == backendSigner, "Invalid signature");

        // Mark as used
        usedQuizHashes[quizHash] = true;

        // Execute payout
        bool success = cUSD.transfer(player, amount);
        require(success, "Payout transfer failed");

        emit PayoutExecuted(player, amount, quizHash, block.timestamp);
    }

    /**
     * @notice Deposit rewards into the contract
     * @param amount Amount of cUSD to deposit
     */
    function depositRewards(uint256 amount) external {
        require(amount > 0, "Amount must be greater than 0");

        bool success = cUSD.transferFrom(msg.sender, address(this), amount);
        require(success, "Deposit failed");

        emit RewardDeposited(msg.sender, amount);
    }

    /**
     * @notice Update entry fee (owner only)
     * @param newFee New entry fee amount in wei
     */
    function updateEntryFee(uint256 newFee) external onlyOwner {
        require(newFee > 0, "Fee must be greater than 0");
        entryFee = newFee;
        emit EntryFeeUpdated(newFee);
    }

    /**
     * @notice Update backend signer address (owner only)
     * @param newSigner New backend signer address
     */
    function updateBackendSigner(address newSigner) external onlyOwner {
        require(newSigner != address(0), "Invalid signer address");
        backendSigner = newSigner;
        emit BackendSignerUpdated(newSigner);
    }

    /**
     * @notice Withdraw accumulated fees (owner only)
     * @param amount Amount to withdraw
     */
    function withdrawFunds(uint256 amount) external onlyOwner nonReentrant {
        require(amount > 0, "Amount must be greater than 0");
        require(
            cUSD.balanceOf(address(this)) >= amount,
            "Insufficient balance"
        );

        bool success = cUSD.transfer(owner(), amount);
        require(success, "Withdrawal failed");

        emit FundsWithdrawn(owner(), amount);
    }

    /**
     * @notice Get contract's cUSD balance
     * @return Current balance in wei
     */
    function getBalance() external view returns (uint256) {
        return cUSD.balanceOf(address(this));
    }

    /**
     * @notice Check if a quiz hash has been used
     * @param quizHash Hash to check
     * @return True if hash has been used
     */
    function isQuizHashUsed(bytes32 quizHash) external view returns (bool) {
        return usedQuizHashes[quizHash];
    }
}
