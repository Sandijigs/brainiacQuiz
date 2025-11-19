import { ethers } from 'ethers';

/**
 * Reward tier based on score percentage
 */
export type RewardTier = 'gold' | 'silver' | 'bronze' | 'none';

/**
 * Reward amounts in cUSD (in ether units)
 */
const REWARD_AMOUNTS = {
  gold: '0.03',    // 90-100%
  silver: '0.015', // 80-89%
  bronze: '0.005', // 60-79%
  none: '0',       // < 60%
};

/**
 * Calculate reward tier based on percentage score
 */
export function calculateRewardTier(percentage: number): RewardTier {
  if (percentage >= 90) return 'gold';
  if (percentage >= 80) return 'silver';
  if (percentage >= 60) return 'bronze';
  return 'none';
}

/**
 * Get base reward amount for a tier (in wei)
 */
export function getBaseReward(tier: RewardTier): string {
  const amountInEther = REWARD_AMOUNTS[tier];
  return ethers.parseEther(amountInEther).toString();
}

/**
 * Calculate streak multiplier
 * +10% per day, max +50%
 */
export function calculateStreakMultiplier(streakDays: number): number {
  const multiplier = 1 + (streakDays * 0.1);
  return Math.min(multiplier, 1.5); // Max 1.5x (50% bonus)
}

/**
 * Calculate final payout with streak multiplier
 * Max payout: 0.05 cUSD
 */
export function calculateFinalPayout(
  baseReward: string,
  streakMultiplier: number
): string {
  const baseAmount = BigInt(baseReward);
  const multipliedAmount = (baseAmount * BigInt(Math.floor(streakMultiplier * 100))) / 100n;

  // Max payout: 0.05 cUSD
  const maxPayout = ethers.parseEther('0.05');
  const finalAmount = multipliedAmount > maxPayout ? maxPayout : multipliedAmount;

  return finalAmount.toString();
}

/**
 * Calculate player's current streak
 */
export function calculateStreak(lastQuizDate: string | null): number {
  if (!lastQuizDate) return 0;

  const lastDate = new Date(lastQuizDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  lastDate.setHours(0, 0, 0, 0);

  const diffTime = today.getTime() - lastDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // Streak continues if played yesterday or today
  if (diffDays <= 1) {
    return diffDays === 0 ? 0 : 1; // Don't count same day
  }

  // Streak broken
  return 0;
}

/**
 * Format cUSD amount from wei to readable string
 */
export function formatCUSD(weiAmount: string): string {
  return ethers.formatEther(weiAmount);
}

/**
 * Calculate percentage score
 */
export function calculatePercentage(correctAnswers: number, totalQuestions: number): number {
  return Math.round((correctAnswers / totalQuestions) * 100);
}
