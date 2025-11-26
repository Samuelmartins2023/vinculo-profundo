'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Smile, Frown, Meh, ThumbsUp, ThumbsDown } from 'lucide-react';
import type { SaveResponseData } from '@/lib/db/queries';

type MoodType = 'great' | 'good' | 'okay' | 'bad' | 'terrible';

interface ResponseFormProps {
  questionId: string;
  userId: string;
  onSubmit: (data: SaveResponseData) => Promise<void>;
  isLoading?: boolean;
}

const moods: Array<{ value: MoodType; icon: React.ReactNode; label: string; color: string }> = [
  { value: 'great', icon: <ThumbsUp className="w-5 h-5" />, label: 'Great', color: 'hover:bg-green-100 hover:text-green-700 hover:border-green-300' },
  { value: 'good', icon: <Smile className="w-5 h-5" />, label: 'Good', color: 'hover:bg-blue-100 hover:text-blue-700 hover:border-blue-300' },
  { value: 'okay', icon: <Meh className="w-5 h-5" />, label: 'Okay', color: 'hover:bg-yellow-100 hover:text-yellow-700 hover:border-yellow-300' },
  { value: 'bad', icon: <Frown className="w-5 h-5" />, label: 'Bad', color: 'hover:bg-orange-100 hover:text-orange-700 hover:border-orange-300' },
  { value: 'terrible', icon: <ThumbsDown className="w-5 h-5" />, label: 'Terrible', color: 'hover:bg-red-100 hover:text-red-700 hover:border-red-300' },
];

export function ResponseForm({ questionId, userId, onSubmit, isLoading = false }: ResponseFormProps) {
  const [answer, setAnswer] = useState('');
  const [mood, setMood] = useState<MoodType | undefined>();
  const [wordCount, setWordCount] = useState(0);
  const [startTime] = useState(Date.now());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate word count
  useEffect(() => {
    const words = answer.trim().split(/\s+/).filter(Boolean);
    setWordCount(words.length);
  }, [answer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!answer.trim()) {
      setError('Please write your response before submitting.');
      return;
    }

    if (wordCount < 3) {
      setError('Please write at least 3 words.');
      return;
    }

    setIsSubmitting(true);

    try {
      const timeSpentSeconds = Math.floor((Date.now() - startTime) / 1000);

      const data: SaveResponseData = {
        userId,
        questionId,
        answer: answer.trim(),
        mood,
        timeSpentSeconds,
      };

      await onSubmit(data);

      // Reset form
      setAnswer('');
      setMood(undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save response. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const minWords = 3;
  const targetWords = 50;
  const isMinimumMet = wordCount >= minWords;
  const progressPercentage = Math.min((wordCount / targetWords) * 100, 100);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle className="font-serif text-xl">Your Response</CardTitle>
          <CardDescription>
            Take your time to reflect and write your thoughts.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Mood Selector */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              How are you feeling right now?
              <span className="text-muted-foreground ml-1">(optional)</span>
            </Label>
            <div className="flex flex-wrap gap-2">
              {moods.map((moodOption) => (
                <Button
                  key={moodOption.value}
                  type="button"
                  variant={mood === moodOption.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setMood(moodOption.value)}
                  className={`flex items-center gap-2 ${mood === moodOption.value ? 'bg-primary text-primary-foreground' : moodOption.color}`}
                  disabled={isLoading || isSubmitting}
                >
                  {moodOption.icon}
                  <span className="hidden sm:inline">{moodOption.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Response Textarea */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="response" className="text-sm font-medium">
                Your Answer
              </Label>
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={isMinimumMet ? 'bg-green-50 text-green-700 border-green-200' : 'bg-muted'}
                >
                  {wordCount} {wordCount === 1 ? 'word' : 'words'}
                </Badge>
              </div>
            </div>

            <Textarea
              id="response"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Start writing your thoughts here..."
              className="min-h-[200px] resize-none focus:ring-2 focus:ring-primary/50"
              disabled={isLoading || isSubmitting}
            />

            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    progressPercentage >= 100
                      ? 'bg-green-500'
                      : progressPercentage >= 60
                      ? 'bg-terracota'
                      : 'bg-terracota/50'
                  }`}
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {wordCount < minWords && `Write at least ${minWords} words to submit`}
                {wordCount >= minWords && wordCount < targetWords && `${targetWords - wordCount} words until target`}
                {wordCount >= targetWords && 'Great depth of reflection!'}
              </p>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm">
              {error}
            </div>
          )}
        </CardContent>

        <CardFooter className="flex justify-between items-center">
          <p className="text-xs text-muted-foreground">
            Your response is private and only visible to you.
          </p>
          <Button
            type="submit"
            disabled={!isMinimumMet || isLoading || isSubmitting}
            className="bg-primary hover:bg-primary/90"
          >
            {isSubmitting ? 'Saving...' : 'Save Response'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
