'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Flame, Target, Calendar, TrendingUp } from 'lucide-react';

interface ProgressBarProps {
  streak: number;
  totalResponses: number;
  monthlyGoal?: number;
  currentMonthResponses?: number;
}

export function ProgressBar({
  streak,
  totalResponses,
  monthlyGoal = 20,
  currentMonthResponses = 0,
}: ProgressBarProps) {
  const monthlyProgress = Math.min((currentMonthResponses / monthlyGoal) * 100, 100);
  const isGoalMet = currentMonthResponses >= monthlyGoal;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="font-serif text-xl flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Your Progress
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Streak Counter */}
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-full">
              <Flame className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current Streak</p>
              <p className="text-2xl font-bold text-foreground">{streak} days</p>
            </div>
          </div>
          <Badge variant="outline" className="bg-white border-orange-300 text-orange-700">
            {streak > 0 ? 'Keep it up!' : 'Start today!'}
          </Badge>
        </div>

        {/* Total Responses */}
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-full">
              <Calendar className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Reflections</p>
              <p className="text-2xl font-bold text-foreground">{totalResponses}</p>
            </div>
          </div>
        </div>

        {/* Monthly Goal Progress */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              <p className="text-sm font-medium">Monthly Goal</p>
            </div>
            <Badge
              variant="outline"
              className={
                isGoalMet
                  ? 'bg-green-50 text-green-700 border-green-300'
                  : 'bg-muted text-muted-foreground'
              }
            >
              {currentMonthResponses} / {monthlyGoal}
            </Badge>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="relative h-3 w-full bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  isGoalMet
                    ? 'bg-gradient-to-r from-green-400 to-green-500'
                    : 'bg-gradient-to-r from-terracota/70 to-terracota'
                }`}
                style={{ width: `${monthlyProgress}%` }}
              />
              {/* Milestone markers */}
              <div className="absolute top-0 left-1/4 h-full w-px bg-white/50" />
              <div className="absolute top-0 left-1/2 h-full w-px bg-white/50" />
              <div className="absolute top-0 left-3/4 h-full w-px bg-white/50" />
            </div>

            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Progress Message */}
          <p className="text-sm text-muted-foreground text-center">
            {isGoalMet ? (
              <span className="text-green-700 font-medium">
                Amazing! You've reached your monthly goal! 🎉
              </span>
            ) : currentMonthResponses === 0 ? (
              'Start your reflection journey this month'
            ) : (
              <>
                {monthlyGoal - currentMonthResponses} more{' '}
                {monthlyGoal - currentMonthResponses === 1 ? 'reflection' : 'reflections'} to reach
                your goal
              </>
            )}
          </p>
        </div>

        {/* Motivational Stats */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">
              {streak > 0 ? Math.round((streak / 30) * 100) : 0}%
            </p>
            <p className="text-xs text-muted-foreground">Consistency Rate</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">
              {totalResponses > 0 ? Math.round(monthlyProgress) : 0}%
            </p>
            <p className="text-xs text-muted-foreground">Monthly Progress</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Compact version for dashboard
export function ProgressBarCompact({ streak, currentMonthResponses = 0, monthlyGoal = 20 }: Omit<ProgressBarProps, 'totalResponses'>) {
  const monthlyProgress = Math.min((currentMonthResponses / monthlyGoal) * 100, 100);

  return (
    <div className="space-y-3 p-4 bg-card rounded-lg border">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-orange-500" />
          <span className="text-sm font-medium">{streak} day streak</span>
        </div>
        <Badge variant="outline" className="text-xs">
          {currentMonthResponses}/{monthlyGoal}
        </Badge>
      </div>

      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-terracota/70 to-terracota transition-all duration-500"
          style={{ width: `${monthlyProgress}%` }}
        />
      </div>
    </div>
  );
}
