import { ethers } from "hardhat";

/**
 * Fund the MiniQuizManager contract with cUSD for rewards
 */
async function main() {
  const contractAddress = process.env.CONTRACT_ADDRESS;

  if (!contractAddress) {
    throw new Error("CONTRACT_ADDRESS not set in .env");
  }

  const [funder] = await ethers.getSigners();
  console.log("💰 Funding contract from:", funder.address);
  console.log("📍 Contract address:", contractAddress);

  // Get contract instances
  const MiniQuizManager = await ethers.getContractFactory("MiniQuizManager");
  const miniQuiz = MiniQuizManager.attach(contractAddress);

  const CUSD_ADDRESS = "0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1"; // Alfajores
  const cUSD = await ethers.getContractAt("IERC20", CUSD_ADDRESS);

  // Amount to fund (1 cUSD for testing)
  const fundAmount = ethers.parseEther("1.0");

  console.log("\n🔍 Checking balances...");
  const funderBalance = await cUSD.balanceOf(funder.address);
  console.log("Your cUSD balance:", ethers.formatEther(funderBalance), "cUSD");

  if (funderBalance < fundAmount) {
    throw new Error("Insufficient cUSD balance. Get testnet cUSD from faucet.");
  }

  // Approve contract to spend cUSD
  console.log("\n✍️  Approving contract to spend cUSD...");
  const approveTx = await cUSD.approve(contractAddress, fundAmount);
  await approveTx.wait();
  console.log("✅ Approval successful");

  // Deposit rewards
  console.log("\n💸 Depositing", ethers.formatEther(fundAmount), "cUSD...");
  const depositTx = await miniQuiz.depositRewards(fundAmount);
  await depositTx.wait();
  console.log("✅ Deposit successful");

  // Check contract balance
  const contractBalance = await miniQuiz.getBalance();
  console.log("\n📊 Contract balance:", ethers.formatEther(contractBalance), "cUSD");
  console.log("\n✨ Funding complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Funding failed:", error);
    process.exit(1);
  });
