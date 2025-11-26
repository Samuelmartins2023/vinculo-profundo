import { auth } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';
import { getDailyQuestion, getUserResponses, getUserStreak, getUserTier } from '@/lib/db/queries';
import { DailyQuestionSection } from '@/components/features/dashboard/DailyQuestionSection';
import { ResponseHistory } from '@/components/features/dashboard/ResponseHistory';
import { UserStats } from '@/components/features/dashboard/UserStats';
import { UpgradeBanner } from '@/components/features/dashboard/UpgradeBanner';
import { submitResponse } from '@/app/actions/responses';

export const metadata = {
  title: 'Dashboard | Vinculo Profundo',
  description: 'Your daily reflection dashboard',
};

async function getDashboardData(userId: string) {
  try {
    const [question, responses, streak, tier] = await Promise.all([
      getDailyQuestion(userId),
      getUserResponses(userId, 5),
      getUserStreak(userId),
      getUserTier(userId),
    ]);

    // Check if user has answered today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const hasAnsweredToday = responses.some((response) => {
      const responseDate = response.createdAt.toDate();
      responseDate.setHours(0, 0, 0, 0);
      return responseDate.getTime() === today.getTime();
    });

    // Calculate monthly stats
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const currentMonthResponses = responses.filter((response) => {
      const date = response.createdAt.toDate();
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    }).length;

    return {
      question,
      responses,
      streak,
      tier,
      hasAnsweredToday,
      totalResponses: responses.length,
      currentMonthResponses,
    };
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return {
      question: null,
      responses: [],
      streak: 0,
      tier: 'free' as const,
      hasAnsweredToday: false,
      totalResponses: 0,
      currentMonthResponses: 0,
    };
  }
}

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  const data = await getDashboardData(session.user.id);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">
          Welcome back, {session.user.name}
        </h1>
        <p className="text-muted-foreground">
          Take a moment to reflect on your day
        </p>
      </div>

      {/* Upgrade Banner for Free Users */}
      {data.tier === 'free' && <UpgradeBanner />}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Daily Question */}
        <div className="lg:col-span-2 space-y-6">
          <DailyQuestionSection
            question={data.question}
            userId={session.user.id}
            hasAnsweredToday={data.hasAnsweredToday}
            onResponseSubmit={async (responseData) => {
              'use server';
              const result = await submitResponse(responseData);
              if (!result.success) {
                throw new Error(result.error);
              }
            }}
          />

          {/* Response History */}
          <ResponseHistory responses={data.responses} limit={5} />
        </div>

        {/* Right Column - Stats */}
        <div className="lg:col-span-1">
          <UserStats
            streak={data.streak}
            totalResponses={data.totalResponses}
            currentMonthResponses={data.currentMonthResponses}
            monthlyGoal={20}
          />
        </div>
      </div>
    </div>
  );
}
