import { ethers } from 'ethers';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const CUSD_ADDRESS = import.meta.env.VITE_CUSD_ADDRESS || '0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1';

// Contract ABIs
const MINI_QUIZ_ABI = [
  'function payEntry() external',
  'function entryFee() external view returns (uint256)',
  'function getBalance() external view returns (uint256)',
  'function executePayout(address player, uint256 amount, bytes32 quizId, uint256 timestamp, bytes signature) external',
];

const ERC20_ABI = [
  'function balanceOf(address account) external view returns (uint256)',
  'function approve(address spender, uint256 amount) external returns (bool)',
  'function allowance(address owner, address spender) external view returns (uint256)',
  'function decimals() external view returns (uint8)',
  'function symbol() external view returns (string)',
];

export class ContractService {
  private provider: ethers.BrowserProvider;
  private signer: ethers.Signer;
  private quizContract: ethers.Contract;
  private cUSDContract: ethers.Contract;

  constructor(provider: ethers.BrowserProvider, signer: ethers.Signer) {
    this.provider = provider;
    this.signer = signer;
    this.quizContract = new ethers.Contract(CONTRACT_ADDRESS, MINI_QUIZ_ABI, signer);
    this.cUSDContract = new ethers.Contract(CUSD_ADDRESS, ERC20_ABI, signer);
  }

  /**
   * Get cUSD balance of an address
   */
  async getCUSDBalance(address: string): Promise<string> {
    const balance = await this.cUSDContract.balanceOf(address);
    return ethers.formatEther(balance);
  }

  /**
   * Get entry fee from contract
   */
  async getEntryFee(): Promise<string> {
    const fee = await this.quizContract.entryFee();
    return ethers.formatEther(fee);
  }

  /**
   * Check cUSD allowance for contract
   */
  async checkAllowance(owner: string): Promise<string> {
    const allowance = await this.cUSDContract.allowance(owner, CONTRACT_ADDRESS);
    return ethers.formatEther(allowance);
  }

  /**
   * Approve cUSD spending
   */
  async approveCUSD(amount: string): Promise<ethers.TransactionReceipt> {
    const amountWei = ethers.parseEther(amount);
    const tx = await this.cUSDContract.approve(CONTRACT_ADDRESS, amountWei);
    return await tx.wait();
  }

  /**
   * Pay entry fee
   */
  async payEntry(): Promise<ethers.TransactionReceipt> {
    const tx = await this.quizContract.payEntry();
    return await tx.wait();
  }

  /**
   * Execute payout (usually called by relayer, but can be called by user)
   */
  async executePayout(
    player: string,
    amount: string,
    quizId: string,
    timestamp: number,
    signature: string
  ): Promise<ethers.TransactionReceipt> {
    const amountWei = ethers.parseEther(amount);
    const tx = await this.quizContract.executePayout(
      player,
      amountWei,
      quizId,
      timestamp,
      signature
    );
    return await tx.wait();
  }

  /**
   * Get contract balance
   */
  async getContractBalance(): Promise<string> {
    const balance = await this.quizContract.getBalance();
    return ethers.formatEther(balance);
  }
}

export const createContractService = (
  provider: ethers.BrowserProvider,
  signer: ethers.Signer
): ContractService => {
  return new ContractService(provider, signer);
};
