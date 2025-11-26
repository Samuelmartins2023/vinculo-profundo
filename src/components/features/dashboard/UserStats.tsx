'use client';

import { ProgressBar } from '@/components/features/ProgressBar';

interface UserStatsProps {
  streak: number;
  totalResponses: number;
  monthlyGoal?: number;
  currentMonthResponses?: number;
}

export function UserStats({
  streak,
  totalResponses,
  monthlyGoal = 20,
  currentMonthResponses = 0,
}: UserStatsProps) {
  return (
    <ProgressBar
      streak={streak}
      totalResponses={totalResponses}
      monthlyGoal={monthlyGoal}
      currentMonthResponses={currentMonthResponses}
    />
  );
}
