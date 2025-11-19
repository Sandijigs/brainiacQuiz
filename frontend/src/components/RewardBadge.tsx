import { getRewardTierLabel, getRewardTierColor, cn } from '../lib/utils';

interface RewardBadgeProps {
  tier: string;
  amount?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function RewardBadge({ tier, amount, size = 'md' }: RewardBadgeProps) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center space-x-2 rounded-full font-semibold',
        getRewardTierColor(tier),
        sizeClasses[size]
      )}
    >
      <span>{getRewardTierLabel(tier)}</span>
      {amount && <span>· {parseFloat(amount).toFixed(4)} cUSD</span>}
    </div>
  );
}
