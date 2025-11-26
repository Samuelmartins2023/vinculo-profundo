'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { Question, QuestionCategory, QuestionDifficulty } from '@/lib/db/schema';

interface QuestionCardProps {
  question: Question;
  isLoading?: boolean;
}

const categoryColors: Record<QuestionCategory, string> = {
  reflection: 'bg-blue-100 text-blue-800 border-blue-200',
  growth: 'bg-green-100 text-green-800 border-green-200',
  gratitude: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  goals: 'bg-purple-100 text-purple-800 border-purple-200',
  mindfulness: 'bg-pink-100 text-pink-800 border-pink-200',
};

const difficultyLabels: Record<QuestionDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  deep: 'Deep',
};

const difficultyColors: Record<QuestionDifficulty, string> = {
  easy: 'bg-terracota/20 text-terracota border-terracota/30',
  medium: 'bg-terracota/40 text-terracota border-terracota/50',
  deep: 'bg-terracota text-white border-terracota',
};

export function QuestionCard({ question, isLoading = false }: QuestionCardProps) {
  if (isLoading) {
    return (
      <Card className="w-full max-w-2xl mx-auto border-2">
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-5 w-16" />
          </div>
          <Skeleton className="h-7 w-full mb-2" />
          <Skeleton className="h-4 w-3/4" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-32 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto border-2 border-border hover:border-primary/50 transition-colors">
      <CardHeader>
        <div className="flex items-center justify-between mb-3">
          <Badge
            variant="outline"
            className={categoryColors[question.category]}
          >
            {question.category.charAt(0).toUpperCase() + question.category.slice(1)}
          </Badge>
          <Badge
            variant="outline"
            className={difficultyColors[question.difficulty]}
          >
            {difficultyLabels[question.difficulty]}
          </Badge>
        </div>

        <CardTitle className="font-serif text-2xl md:text-3xl leading-tight text-foreground">
          {question.text}
        </CardTitle>

        {question.tags && question.tags.length > 0 && (
          <CardDescription className="flex flex-wrap gap-2 mt-3">
            {question.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-xs px-2 py-1 bg-muted rounded-full text-muted-foreground"
              >
                #{tag}
              </span>
            ))}
          </CardDescription>
        )}
      </CardHeader>

      <CardContent>
        <div className="text-sm text-muted-foreground space-y-1">
          <p>Take your time to reflect on this question.</p>
          <p className="text-xs">
            There are no right or wrong answers - just your truth.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// Loading state component
export function QuestionCardSkeleton() {
  return <QuestionCard question={{} as Question} isLoading={true} />;
}
