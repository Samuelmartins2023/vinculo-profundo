'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Crown, Sparkles, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export function UpgradeBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return null;
  }

  return (
    <Card className="relative overflow-hidden border-2 border-amber-200 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50">
      <CardContent className="p-6">
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
          </div>

          <div className="flex-1">
            <h3 className="font-serif text-lg font-bold text-foreground mb-1">
              Unlock Your Full Potential
            </h3>
            <p className="text-sm text-muted-foreground mb-3 md:mb-0">
              Upgrade to Premium for unlimited daily reflections, advanced analytics, and personalized insights.
            </p>
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <Button
              asChild
              size="sm"
              className="flex-1 md:flex-none bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
            >
              <Link href="/pricing">
                <Sparkles className="w-4 h-4 mr-2" />
                Upgrade Now
              </Link>
            </Button>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-200 rounded-full opacity-20 blur-2xl" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-orange-200 rounded-full opacity-20 blur-2xl" />
      </CardContent>
    </Card>
  );
}
