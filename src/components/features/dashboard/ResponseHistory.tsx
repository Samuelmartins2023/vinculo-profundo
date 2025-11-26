'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, MessageSquare, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { Response, Question } from '@/lib/db/schema';

interface ResponseWithQuestion extends Response {
  question?: Question;
}

interface ResponseHistoryProps {
  responses: ResponseWithQuestion[];
  limit?: number;
}

export function ResponseHistory({ responses, limit = 5 }: ResponseHistoryProps) {
  const displayedResponses = responses.slice(0, limit);

  if (responses.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-serif">Recent Reflections</CardTitle>
          <CardDescription>Your latest responses will appear here</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-8 text-center text-muted-foreground">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No reflections yet. Start with today's question!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="font-serif">Recent Reflections</CardTitle>
            <CardDescription>
              {responses.length} {responses.length === 1 ? 'reflection' : 'reflections'} recorded
            </CardDescription>
          </div>
          {responses.length > limit && (
            <Button asChild variant="ghost" size="sm">
              <Link href="/history">
                View All
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayedResponses.map((response) => (
            <ResponseItem key={response.id} response={response} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ResponseItem({ response }: { response: ResponseWithQuestion }) {
  const date = response.createdAt.toDate();
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);

  const wordCount = response.wordCount;
  const preview = response.answer.substring(0, 150) + (response.answer.length > 150 ? '...' : '');

  return (
    <div className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1">
          {response.question && (
            <h4 className="font-medium text-sm line-clamp-1 mb-1">
              {response.question.text}
            </h4>
          )}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="w-3 h-3" />
            <span>{formattedDate}</span>
            <span>•</span>
            <span>{wordCount} words</span>
          </div>
        </div>
        {response.mood && (
          <Badge variant="outline" className="capitalize text-xs">
            {response.mood}
          </Badge>
        )}
      </div>
      <p className="text-sm text-muted-foreground line-clamp-2">{preview}</p>
    </div>
  );
}
