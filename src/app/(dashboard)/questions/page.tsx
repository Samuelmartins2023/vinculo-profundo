import { auth } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';
import { getUserTier } from '@/lib/db/queries';
import { getDb } from '@/lib/db/firebase';
import { QuestionCard } from '@/components/features/QuestionCard';
import { PremiumUpsellCard } from '@/components/features/PremiumBadge';
import { Badge } from '@/components/ui/badge';
import type { Question, QuestionCategory } from '@/lib/db/schema';

export const metadata = {
  title: 'Explore Questions | Vinculo Profundo',
  description: 'Browse all reflection questions',
};

async function getAllQuestions(limit?: number): Promise<Question[]> {
  try {
    const db = getDb();

    let query = db
      .collection('questions')
      .where('active', '==', true)
      .orderBy('category', 'asc')
      .orderBy('createdAt', 'desc');

    if (limit) {
      query = query.limit(limit);
    }

    const snapshot = await query.get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Question));
  } catch (error) {
    console.error('Error fetching questions:', error);
    return [];
  }
}

export default async function QuestionsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  const tier = await getUserTier(session.user.id);
  const isPremium = tier === 'professional' || tier === 'expert';

  // Free users can only see 3 questions, premium users see all
  const limit = isPremium ? undefined : 3;
  const questions = await getAllQuestions(limit);

  // Group by category
  const questionsByCategory = questions.reduce((acc, question) => {
    const category = question.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(question);
    return acc;
  }, {} as Record<QuestionCategory, Question[]>);

  const categories: QuestionCategory[] = ['reflection', 'growth', 'gratitude', 'goals', 'mindfulness'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">
          Explore Questions
        </h1>
        <p className="text-muted-foreground">
          {isPremium
            ? 'Browse our complete library of reflection questions'
            : 'Preview our question library. Upgrade for unlimited access.'}
        </p>
      </div>

      {/* Premium Upsell for Free Users */}
      {!isPremium && (
        <PremiumUpsellCard
          currentTier={tier}
          feature="Full Question Library"
        />
      )}

      {/* Questions by Category */}
      <div className="space-y-12">
        {categories.map((category) => {
          const categoryQuestions = questionsByCategory[category] || [];

          if (categoryQuestions.length === 0) return null;

          return (
            <div key={category} className="space-y-4">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="text-base px-3 py-1 capitalize">
                  {category}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {categoryQuestions.length} {categoryQuestions.length === 1 ? 'question' : 'questions'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {categoryQuestions.map((question) => (
                  <QuestionCard key={question.id} question={question} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Locked Message for Free Users */}
      {!isPremium && questions.length >= 3 && (
        <div className="p-12 text-center rounded-lg border-2 border-dashed bg-muted/30">
          <div className="max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <svg
                className="w-8 h-8 text-primary"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-xl font-serif font-bold">
              Unlock {Math.max(0, 47 - questions.length)}+ More Questions
            </h3>
            <p className="text-muted-foreground">
              Upgrade to premium to access our full library of thoughtfully crafted reflection questions.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
