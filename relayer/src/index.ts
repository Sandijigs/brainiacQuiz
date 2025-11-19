import { ethers } from 'ethers';
import dotenv from 'dotenv';
import axios from 'axios';
import { getDatabase } from './db';

dotenv.config();

// Contract ABI (only the functions we need)
const MINI_QUIZ_ABI = [
  'function executePayout(address player, uint256 amount, bytes32 quizId, uint256 timestamp, bytes signature) external',
  'function getBalance() external view returns (uint256)',
  'function isQuizHashUsed(bytes32 quizHash) external view returns (bool)',
  'event PayoutExecuted(address indexed player, uint256 amount, bytes32 quizHash, uint256 timestamp)',
];

interface PendingPayout {
  quizId: string;
  playerAddress: string;
  amount: string;
  quizIdHash: string;
  timestamp: number;
  signature: string;
}

class MiniQuizRelayer {
  private provider: ethers.JsonRpcProvider;
  private wallet: ethers.Wallet;
  private contract: ethers.Contract;
  private pollInterval: number;
  private isRunning: boolean = false;
  private db: ReturnType<typeof getDatabase>;

  constructor() {
    // Validate environment variables
    this.validateEnv();

    // Initialize provider and wallet
    const rpcUrl = process.env.CELO_RPC_URL!;
    const privateKey = process.env.RELAYER_PRIVATE_KEY!;
    const contractAddress = process.env.CONTRACT_ADDRESS!;

    this.provider = new ethers.JsonRpcProvider(rpcUrl);
    this.wallet = new ethers.Wallet(privateKey, this.provider);
    this.contract = new ethers.Contract(contractAddress, MINI_QUIZ_ABI, this.wallet);
    this.pollInterval = parseInt(process.env.POLL_INTERVAL_MS || '30000');
    this.db = getDatabase();

    console.log('✅ MiniQuiz Relayer initialized');
    console.log('   Relayer address:', this.wallet.address);
    console.log('   Contract address:', contractAddress);
    console.log('   RPC URL:', rpcUrl);
    console.log('   Poll interval:', this.pollInterval / 1000, 'seconds');
  }

  private validateEnv() {
    const required = [
      'RELAYER_PRIVATE_KEY',
      'CONTRACT_ADDRESS',
      'CELO_RPC_URL',
    ];

    for (const key of required) {
      if (!process.env[key]) {
        throw new Error(`Missing required environment variable: ${key}`);
      }
    }
  }

  /**
   * Check relayer wallet balance
   */
  private async checkBalance() {
    const balance = await this.provider.getBalance(this.wallet.address);
    const balanceInEther = ethers.formatEther(balance);

    console.log(`💰 Relayer balance: ${balanceInEther} CELO`);

    if (balance < ethers.parseEther('0.01')) {
      console.warn('⚠️  WARNING: Low balance! Please fund the relayer wallet.');
    }

    return balance;
  }

  /**
   * Fetch pending payouts from local database
   */
  private async getPendingPayouts(): Promise<PendingPayout[]> {
    try {
      const sessions = this.db
        .prepare(
          `SELECT id, player_address, final_payout, payout_signature, submitted_at
           FROM quiz_sessions
           WHERE status = 'submitted' AND payout_signature IS NOT NULL
           LIMIT 10`
        )
        .all() as any[];

      return sessions.map((s) => ({
        quizId: s.id,
        playerAddress: s.player_address,
        amount: s.final_payout,
        quizIdHash: ethers.id(`${s.player_address}-${s.started_at}`),
        timestamp: s.submitted_at,
        signature: s.payout_signature,
      }));
    } catch (error) {
      console.error('Error fetching pending payouts:', error);
      return [];
    }
  }

  /**
   * Process a single payout
   */
  private async processPayout(payout: PendingPayout): Promise<boolean> {
    try {
      console.log(`\n📤 Processing payout for ${payout.playerAddress}`);
      console.log(`   Quiz ID: ${payout.quizId}`);
      console.log(`   Amount: ${ethers.formatEther(payout.amount)} cUSD`);

      // Check if already paid
      const isUsed = await this.contract.isQuizHashUsed(payout.quizIdHash);
      if (isUsed) {
        console.log('   ⏭️  Already paid, skipping');
        await this.markAsPaid(payout.quizId, '0x0000000000000000000000000000000000000000000000000000000000000000');
        return true;
      }

      // Verify timestamp is not too old (safety check)
      const now = Math.floor(Date.now() / 1000);
      if (now - payout.timestamp > 3600) {
        console.log('   ❌ Payout request expired (>1 hour old)');
        return false;
      }

      // Execute payout transaction
      console.log('   📝 Sending transaction...');
      const tx = await this.contract.executePayout(
        payout.playerAddress,
        payout.amount,
        payout.quizIdHash,
        payout.timestamp,
        payout.signature,
        {
          gasLimit: 300000,
        }
      );

      console.log('   ⏳ Transaction sent:', tx.hash);
      console.log('   🔄 Waiting for confirmation...');

      const receipt = await tx.wait();

      if (receipt.status === 1) {
        console.log('   ✅ Payout successful!');
        console.log('   🔗 TX:', tx.hash);

        // Update database
        await this.markAsPaid(payout.quizId, tx.hash);
        return true;
      } else {
        console.log('   ❌ Transaction failed');
        return false;
      }
    } catch (error: any) {
      console.error('   ❌ Error processing payout:', error.message);

      // Check if error is due to already paid
      if (error.message.includes('Payout already claimed')) {
        await this.markAsPaid(payout.quizId, '0x0000000000000000000000000000000000000000000000000000000000000000');
      }

      return false;
    }
  }

  /**
   * Mark payout as paid in database
   */
  private async markAsPaid(quizId: string, txHash: string) {
    try {
      this.db
        .prepare(
          `UPDATE quiz_sessions
           SET status = 'paid', payout_tx_hash = ?, paid_at = ?
           WHERE id = ?`
        )
        .run(txHash, Math.floor(Date.now() / 1000), quizId);
    } catch (error) {
      console.error('Error updating database:', error);
    }
  }

  /**
   * Main polling loop
   */
  private async poll() {
    try {
      console.log('\n🔍 Checking for pending payouts...');

      const pendingPayouts = await this.getPendingPayouts();

      if (pendingPayouts.length === 0) {
        console.log('   No pending payouts');
        return;
      }

      console.log(`   Found ${pendingPayouts.length} pending payout(s)`);

      // Process payouts sequentially to avoid nonce issues
      for (const payout of pendingPayouts) {
        await this.processPayout(payout);
        // Small delay between transactions
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    } catch (error) {
      console.error('❌ Poll error:', error);
    }
  }

  /**
   * Start the relayer
   */
  public async start() {
    console.log('\n🚀 Starting MiniQuiz Relayer...\n');

    // Check if enabled
    if (process.env.RELAYER_ENABLED === 'false') {
      console.log('⚠️  Relayer is disabled in configuration');
      return;
    }

    // Check balance
    await this.checkBalance();

    // Check contract balance
    try {
      const contractBalance = await this.contract.getBalance();
      console.log(`💼 Contract balance: ${ethers.formatEther(contractBalance)} cUSD`);

      if (contractBalance < ethers.parseEther('0.1')) {
        console.warn('⚠️  WARNING: Contract has low cUSD balance for payouts!');
      }
    } catch (error) {
      console.error('❌ Error checking contract balance:', error);
    }

    this.isRunning = true;
    console.log('\n✅ Relayer is running...\n');

    // Start polling loop
    while (this.isRunning) {
      await this.poll();
      await new Promise((resolve) => setTimeout(resolve, this.pollInterval));
    }
  }

  /**
   * Stop the relayer
   */
  public stop() {
    console.log('\n🛑 Stopping relayer...');
    this.isRunning = false;
  }
}

// Main execution
async function main() {
  const relayer = new MiniQuizRelayer();

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n\n👋 Received SIGINT, shutting down gracefully...');
    relayer.stop();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\n\n👋 Received SIGTERM, shutting down gracefully...');
    relayer.stop();
    process.exit(0);
  });

  try {
    await relayer.start();
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export { MiniQuizRelayer };
