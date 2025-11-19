import { ethers } from 'ethers';

/**
 * Sign a payout message with the backend wallet
 */
export async function signPayoutMessage(
  playerAddress: string,
  amount: string,
  quizId: string,
  timestamp: number
): Promise<string> {
  const privateKey = process.env.BACKEND_SIGNER_PRIVATE_KEY;

  if (!privateKey) {
    throw new Error('BACKEND_SIGNER_PRIVATE_KEY not configured');
  }

  // Create wallet from private key
  const wallet = new ethers.Wallet(privateKey);

  // Create message hash (must match contract logic)
  const messageHash = ethers.solidityPackedKeccak256(
    ['address', 'uint256', 'bytes32', 'uint256'],
    [playerAddress, amount, quizId, timestamp]
  );

  // Sign the message
  const signature = await wallet.signMessage(ethers.getBytes(messageHash));

  return signature;
}

/**
 * Verify a signature
 */
export function verifySignature(
  messageHash: string,
  signature: string,
  expectedSigner: string
): boolean {
  try {
    const recoveredAddress = ethers.verifyMessage(
      ethers.getBytes(messageHash),
      signature
    );
    return recoveredAddress.toLowerCase() === expectedSigner.toLowerCase();
  } catch (error) {
    console.error('Signature verification failed:', error);
    return false;
  }
}

/**
 * Validate Ethereum address
 */
export function isValidAddress(address: string): boolean {
  return ethers.isAddress(address);
}

/**
 * Generate quiz ID hash
 */
export function generateQuizId(playerAddress: string, timestamp: number): string {
  return ethers.id(`${playerAddress}-${timestamp}`);
}
