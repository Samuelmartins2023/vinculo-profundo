'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, X, Sparkles, Crown } from 'lucide-react';
import type { UserTier } from '@/lib/db/schema';

interface PricingCardProps {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  limitations?: string[];
  buttonText: string;
  buttonDisabled?: boolean;
  isCurrent?: boolean;
  isPopular?: boolean;
  tier: UserTier;
  priceId?: string;
}

export function PricingCard({
  name,
  price,
  period,
  description,
  features,
  limitations = [],
  buttonText,
  buttonDisabled = false,
  isCurrent = false,
  isPopular = false,
  tier,
  priceId,
}: PricingCardProps) {
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    if (!priceId) return;

    setLoading(true);

    try {
      // Create checkout session
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ priceId }),
      });

      const { url, error } = await response.json();

      if (error) {
        throw new Error(error);
      }

      // Redirect to Stripe Checkout
      if (url) {
        window.location.href = url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      alert('Failed to start checkout. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isProfessional = tier === 'professional';
  const isExpert = tier === 'expert';

  return (
    <Card className={`relative flex flex-col ${isCurrent ? 'border-2 border-primary' : ''} ${isPopular ? 'border-2 border-terracota' : ''}`}>
      {isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-terracota hover:bg-terracota text-white">
            Most Popular
          </Badge>
        </div>
      )}

      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <CardTitle className="text-2xl font-serif flex items-center gap-2">
            {isProfessional && <Sparkles className="w-5 h-5 text-blue-600" />}
            {isExpert && <Crown className="w-5 h-5 text-amber-600" />}
            {name}
          </CardTitle>
          {isCurrent && (
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary">
              Current
            </Badge>
          )}
        </div>
        <div className="mb-2">
          <span className="text-4xl font-bold">{price}</span>
          <span className="text-muted-foreground ml-2">/{period}</span>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent className="flex-1">
        <div className="space-y-3">
          <p className="text-sm font-medium">What's included:</p>
          <ul className="space-y-2">
            {features.map((feature, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {limitations.length > 0 && (
            <>
              <p className="text-sm font-medium pt-3">Limitations:</p>
              <ul className="space-y-2">
                {limitations.map((limitation, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <X className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <span>{limitation}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </CardContent>

      <CardFooter>
        <Button
          className="w-full"
          disabled={buttonDisabled || loading}
          onClick={priceId ? handleSubscribe : undefined}
          variant={isCurrent ? 'outline' : isPopular ? 'default' : 'secondary'}
        >
          {loading ? 'Loading...' : buttonText}
        </Button>
      </CardFooter>
    </Card>
  );
}
