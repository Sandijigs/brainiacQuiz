import { ethers } from "hardhat";

/**
 * Deploy MiniQuizManager contract
 *
 * Requirements:
 * - PRIVATE_KEY in .env for deployment account
 * - Backend signer address configured
 * - Sufficient balance for gas
 */
async function main() {
  console.log("🚀 Starting MiniQuiz contract deployment...\n");

  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "CELO\n");

  // cUSD token address on Celo Sepolia (Alfajores uses same address)
  const CUSD_ADDRESS = "0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1"; // Alfajores cUSD

  // Backend signer address (you should change this to your actual backend wallet)
  const BACKEND_SIGNER = process.env.BACKEND_SIGNER_ADDRESS || deployer.address;

  console.log("🔧 Configuration:");
  console.log("   cUSD Address:", CUSD_ADDRESS);
  console.log("   Backend Signer:", BACKEND_SIGNER);
  console.log("");

  // Deploy MiniQuizManager
  console.log("📦 Deploying MiniQuizManager...");
  const MiniQuizManager = await ethers.getContractFactory("MiniQuizManager");
  const miniQuizManager = await MiniQuizManager.deploy(
    CUSD_ADDRESS,
    BACKEND_SIGNER
  );

  await miniQuizManager.waitForDeployment();
  const contractAddress = await miniQuizManager.getAddress();

  console.log("✅ MiniQuizManager deployed to:", contractAddress);
  console.log("");

  // Display contract info
  const entryFee = await miniQuizManager.entryFee();
  const maxPayout = await miniQuizManager.MAX_PAYOUT();

  console.log("📋 Contract Configuration:");
  console.log("   Entry Fee:", ethers.formatEther(entryFee), "cUSD");
  console.log("   Max Payout:", ethers.formatEther(maxPayout), "cUSD");
  console.log("");

  console.log("🎯 Next Steps:");
  console.log("1. Add this contract address to your .env files:");
  console.log(`   CONTRACT_ADDRESS=${contractAddress}`);
  console.log("");
  console.log("2. Fund the contract with cUSD rewards:");
  console.log(`   - Send cUSD to: ${contractAddress}`);
  console.log("   - Or call depositRewards() function");
  console.log("");
  console.log("3. Verify contract on Celoscan (optional):");
  console.log(`   npx hardhat verify --network alfajores ${contractAddress} "${CUSD_ADDRESS}" "${BACKEND_SIGNER}"`);
  console.log("");

  // Save deployment info
  const deploymentInfo = {
    network: (await ethers.provider.getNetwork()).name,
    contractAddress: contractAddress,
    cUsdAddress: CUSD_ADDRESS,
    backendSigner: BACKEND_SIGNER,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    entryFee: ethers.formatEther(entryFee),
    maxPayout: ethers.formatEther(maxPayout),
  };

  console.log("💾 Deployment Info:");
  console.log(JSON.stringify(deploymentInfo, null, 2));
  console.log("");
  console.log("✨ Deployment complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
