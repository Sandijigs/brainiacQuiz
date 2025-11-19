import { expect } from "chai";
import { ethers } from "hardhat";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
import { MiniQuizManager } from "../typechain-types";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("MiniQuizManager", function () {
  let miniQuiz: MiniQuizManager;
  let mockCUSD: any;
  let owner: SignerWithAddress;
  let backendSigner: SignerWithAddress;
  let player1: SignerWithAddress;
  let player2: SignerWithAddress;

  const ENTRY_FEE = ethers.parseEther("0.01");
  const MAX_PAYOUT = ethers.parseEther("0.05");

  beforeEach(async function () {
    [owner, backendSigner, player1, player2] = await ethers.getSigners();

    // Deploy mock cUSD token
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    mockCUSD = await MockERC20.deploy("Celo Dollar", "cUSD");
    await mockCUSD.waitForDeployment();

    // Mint tokens to players and owner
    await mockCUSD.mint(player1.address, ethers.parseEther("100"));
    await mockCUSD.mint(player2.address, ethers.parseEther("100"));
    await mockCUSD.mint(owner.address, ethers.parseEther("1000"));

    // Deploy MiniQuizManager
    const MiniQuizManager = await ethers.getContractFactory("MiniQuizManager");
    miniQuiz = await MiniQuizManager.deploy(
      await mockCUSD.getAddress(),
      backendSigner.address
    );
    await miniQuiz.waitForDeployment();

    // Fund contract with rewards
    const fundAmount = ethers.parseEther("10");
    await mockCUSD.approve(await miniQuiz.getAddress(), fundAmount);
    await miniQuiz.depositRewards(fundAmount);
  });

  describe("Deployment", function () {
    it("Should set the correct cUSD address", async function () {
      expect(await miniQuiz.cUSD()).to.equal(await mockCUSD.getAddress());
    });

    it("Should set the correct backend signer", async function () {
      expect(await miniQuiz.backendSigner()).to.equal(backendSigner.address);
    });

    it("Should set the correct entry fee", async function () {
      expect(await miniQuiz.entryFee()).to.equal(ENTRY_FEE);
    });

    it("Should set the correct max payout", async function () {
      expect(await miniQuiz.MAX_PAYOUT()).to.equal(MAX_PAYOUT);
    });
  });

  describe("Entry Fee Payment", function () {
    it("Should allow player to pay entry fee", async function () {
      await mockCUSD.connect(player1).approve(await miniQuiz.getAddress(), ENTRY_FEE);

      await expect(miniQuiz.connect(player1).payEntry())
        .to.emit(miniQuiz, "EntryPaid")
        .withArgs(player1.address, ENTRY_FEE, await time.latest() + 1);

      expect(await miniQuiz.totalEntriesPaid(player1.address)).to.equal(ENTRY_FEE);
    });

    it("Should fail if player hasn't approved cUSD", async function () {
      await expect(miniQuiz.connect(player1).payEntry()).to.be.reverted;
    });

    it("Should track multiple entry payments", async function () {
      await mockCUSD.connect(player1).approve(await miniQuiz.getAddress(), ENTRY_FEE * 3n);

      await miniQuiz.connect(player1).payEntry();
      await miniQuiz.connect(player1).payEntry();
      await miniQuiz.connect(player1).payEntry();

      expect(await miniQuiz.totalEntriesPaid(player1.address)).to.equal(ENTRY_FEE * 3n);
    });
  });

  describe("Payout Execution", function () {
    it("Should execute valid payout with correct signature", async function () {
      const payoutAmount = ethers.parseEther("0.03");
      const quizId = ethers.id("quiz-123");
      const timestamp = await time.latest();

      // Create signature
      const messageHash = ethers.solidityPackedKeccak256(
        ["address", "uint256", "bytes32", "uint256"],
        [player1.address, payoutAmount, quizId, timestamp]
      );
      const signature = await backendSigner.signMessage(ethers.getBytes(messageHash));

      const initialBalance = await mockCUSD.balanceOf(player1.address);

      await expect(
        miniQuiz.executePayout(player1.address, payoutAmount, quizId, timestamp, signature)
      )
        .to.emit(miniQuiz, "PayoutExecuted")
        .withArgs(player1.address, payoutAmount, messageHash, await time.latest() + 1);

      const finalBalance = await mockCUSD.balanceOf(player1.address);
      expect(finalBalance - initialBalance).to.equal(payoutAmount);
    });

    it("Should reject invalid signature", async function () {
      const payoutAmount = ethers.parseEther("0.03");
      const quizId = ethers.id("quiz-123");
      const timestamp = await time.latest();

      // Sign with wrong signer
      const messageHash = ethers.solidityPackedKeccak256(
        ["address", "uint256", "bytes32", "uint256"],
        [player1.address, payoutAmount, quizId, timestamp]
      );
      const signature = await player2.signMessage(ethers.getBytes(messageHash));

      await expect(
        miniQuiz.executePayout(player1.address, payoutAmount, quizId, timestamp, signature)
      ).to.be.revertedWith("Invalid signature");
    });

    it("Should prevent double payout", async function () {
      const payoutAmount = ethers.parseEther("0.03");
      const quizId = ethers.id("quiz-123");
      const timestamp = await time.latest();

      const messageHash = ethers.solidityPackedKeccak256(
        ["address", "uint256", "bytes32", "uint256"],
        [player1.address, payoutAmount, quizId, timestamp]
      );
      const signature = await backendSigner.signMessage(ethers.getBytes(messageHash));

      // First payout should succeed
      await miniQuiz.executePayout(player1.address, payoutAmount, quizId, timestamp, signature);

      // Second payout should fail
      await expect(
        miniQuiz.executePayout(player1.address, payoutAmount, quizId, timestamp, signature)
      ).to.be.revertedWith("Payout already claimed");
    });

    it("Should reject payout exceeding max amount", async function () {
      const payoutAmount = ethers.parseEther("0.06"); // > MAX_PAYOUT
      const quizId = ethers.id("quiz-123");
      const timestamp = await time.latest();

      const messageHash = ethers.solidityPackedKeccak256(
        ["address", "uint256", "bytes32", "uint256"],
        [player1.address, payoutAmount, quizId, timestamp]
      );
      const signature = await backendSigner.signMessage(ethers.getBytes(messageHash));

      await expect(
        miniQuiz.executePayout(player1.address, payoutAmount, quizId, timestamp, signature)
      ).to.be.revertedWith("Invalid payout amount");
    });

    it("Should reject expired payout request", async function () {
      const payoutAmount = ethers.parseEther("0.03");
      const quizId = ethers.id("quiz-123");
      const timestamp = await time.latest();

      // Advance time by 2 hours
      await time.increase(7200);

      const messageHash = ethers.solidityPackedKeccak256(
        ["address", "uint256", "bytes32", "uint256"],
        [player1.address, payoutAmount, quizId, timestamp]
      );
      const signature = await backendSigner.signMessage(ethers.getBytes(messageHash));

      await expect(
        miniQuiz.executePayout(player1.address, payoutAmount, quizId, timestamp, signature)
      ).to.be.revertedWith("Payout request expired");
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to update entry fee", async function () {
      const newFee = ethers.parseEther("0.02");

      await expect(miniQuiz.updateEntryFee(newFee))
        .to.emit(miniQuiz, "EntryFeeUpdated")
        .withArgs(newFee);

      expect(await miniQuiz.entryFee()).to.equal(newFee);
    });

    it("Should allow owner to update backend signer", async function () {
      await expect(miniQuiz.updateBackendSigner(player2.address))
        .to.emit(miniQuiz, "BackendSignerUpdated")
        .withArgs(player2.address);

      expect(await miniQuiz.backendSigner()).to.equal(player2.address);
    });

    it("Should allow owner to withdraw funds", async function () {
      const withdrawAmount = ethers.parseEther("1");
      const initialBalance = await mockCUSD.balanceOf(owner.address);

      await expect(miniQuiz.withdrawFunds(withdrawAmount))
        .to.emit(miniQuiz, "FundsWithdrawn")
        .withArgs(owner.address, withdrawAmount);

      const finalBalance = await mockCUSD.balanceOf(owner.address);
      expect(finalBalance - initialBalance).to.equal(withdrawAmount);
    });

    it("Should reject non-owner admin actions", async function () {
      await expect(
        miniQuiz.connect(player1).updateEntryFee(ethers.parseEther("0.02"))
      ).to.be.reverted;

      await expect(
        miniQuiz.connect(player1).updateBackendSigner(player2.address)
      ).to.be.reverted;

      await expect(
        miniQuiz.connect(player1).withdrawFunds(ethers.parseEther("1"))
      ).to.be.reverted;
    });
  });

  describe("View Functions", function () {
    it("Should return correct balance", async function () {
      const balance = await miniQuiz.getBalance();
      expect(balance).to.equal(ethers.parseEther("10"));
    });

    it("Should check if quiz hash is used", async function () {
      const quizHash = ethers.id("test-hash");
      expect(await miniQuiz.isQuizHashUsed(quizHash)).to.be.false;
    });
  });
});

// Mock ERC20 contract for testing
// This will be automatically generated when compiling
