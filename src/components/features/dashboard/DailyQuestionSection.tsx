'use client';

import { useState } from 'react';
import { QuestionCard } from '@/components/features/QuestionCard';
import { ResponseForm } from '@/components/features/ResponseForm';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { Question } from '@/lib/db/schema';
import type { SaveResponseData } from '@/lib/db/queries';

interface DailyQuestionSectionProps {
  question: Question | null;
  userId: string;
  hasAnsweredToday: boolean;
  onResponseSubmit: (data: SaveResponseData) => Promise<void>;
}

export function DailyQuestionSection({
  question,
  userId,
  hasAnsweredToday,
  onResponseSubmit,
}: DailyQuestionSectionProps) {
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (data: SaveResponseData) => {
    setIsSubmitting(true);
    try {
      await onResponseSubmit(data);
      setSuccess(true);
      setShowForm(false);

      // Reload page after 2 seconds to show updated stats
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error('Failed to submit response:', error);
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!question) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-serif font-bold">Today's Reflection</h2>
        <div className="p-8 text-center bg-card border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground">
            No questions available at the moment. Please check back later.
          </p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-serif font-bold">Today's Reflection</h2>
        <div className="p-8 text-center bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg">
          <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-green-900 mb-2">
            Response Saved!
          </h3>
          <p className="text-green-700">
            Your reflection has been recorded. Come back tomorrow for a new question.
          </p>
        </div>
      </div>
    );
  }

  if (hasAnsweredToday && !showForm) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-serif font-bold">Today's Reflection</h2>
        <div className="p-8 text-center bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg">
          <CheckCircle2 className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-blue-900 mb-2">
            You've completed today's reflection!
          </h3>
          <p className="text-blue-700 mb-4">
            Come back tomorrow for a new question, or explore more in the question library.
          </p>
          <Button asChild variant="outline" className="border-blue-300 hover:bg-blue-100">
            <a href="/questions">
              Explore More Questions
              <ArrowRight className="w-4 h-4 ml-2" />
            </a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl md:text-3xl font-serif font-bold">Today's Reflection</h2>
        {showForm && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowForm(false)}
          >
            Hide Form
          </Button>
        )}
      </div>

      <QuestionCard question={question} />

      {!showForm ? (
        <div className="flex justify-center">
          <Button
            size="lg"
            onClick={() => setShowForm(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Start Reflecting
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      ) : (
        <ResponseForm
          questionId={question.id}
          userId={userId}
          onSubmit={handleSubmit}
          isLoading={isSubmitting}
        />
      )}
    </div>
  );
}
