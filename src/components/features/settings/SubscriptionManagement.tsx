'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, CreditCard } from 'lucide-react';
import Link from 'next/link';
import type { UserTier } from '@/lib/db/schema';

interface SubscriptionManagementProps {
  tier: UserTier;
  subscription: any;
}

export function SubscriptionManagement({ tier, subscription }: SubscriptionManagementProps) {
  const [loading, setLoading] = useState(false);

  const handleManageSubscription = async () => {
    setLoading(true);

    try {
      const response = await fetch('/api/portal', {
        method: 'POST',
      });

      const { url, error } = await response.json();

      if (error) {
        throw new Error(error);
      }

      // Redirect to customer portal
      window.location.href = url;
    } catch (error) {
      console.error('Error opening customer portal:', error);
      alert('Failed to open billing portal. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Format dates
  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';

    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp._seconds * 1000);

    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Subscription</CardTitle>
        <CardDescription>Manage your plan and billing</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {tier === 'free' ? (
          <>
            <p className="text-sm text-muted-foreground">
              You are currently on the free plan.
            </p>
            <div className="p-4 bg-muted/50 rounded-lg border">
              <p className="text-sm mb-2 font-medium">Upgrade to unlock:</p>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Unlimited daily reflections</li>
                <li>• Full question library access</li>
                <li>• Advanced analytics</li>
                <li>• Priority support</li>
              </ul>
            </div>
          </>
        ) : (
          <>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Current Plan</span>
                <Badge className="capitalize">{tier}</Badge>
              </div>

              {subscription && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge
                      variant="outline"
                      className={
                        subscription.status === 'active'
                          ? 'bg-green-50 text-green-700 border-green-300'
                          : 'bg-yellow-50 text-yellow-700 border-yellow-300'
                      }
                    >
                      {subscription.status}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Next billing date</span>
                    <span className="text-sm font-medium">
                      {formatDate(subscription.currentPeriodEnd)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Amount</span>
                    <span className="text-sm font-medium">
                      €{(subscription.amount / 100).toFixed(2)}/{subscription.interval}
                    </span>
                  </div>

                  {subscription.cancelAtPeriodEnd && (
                    <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                      <p className="text-sm text-destructive">
                        Your subscription will be canceled on {formatDate(subscription.currentPeriodEnd)}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        {tier === 'free' ? (
          <Button asChild className="w-full">
            <Link href="/pricing">
              Upgrade Now
            </Link>
          </Button>
        ) : (
          <>
            <Button
              onClick={handleManageSubscription}
              disabled={loading}
              className="w-full"
              variant="outline"
            >
              <CreditCard className="w-4 h-4 mr-2" />
              {loading ? 'Loading...' : 'Manage Subscription'}
              <ExternalLink className="w-3 h-3 ml-2" />
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Cancel, update payment method, or view invoices
            </p>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
