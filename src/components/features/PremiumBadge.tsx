'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Crown, Sparkles, Check, Zap, Lock } from 'lucide-react';
import Link from 'next/link';
import type { UserTier } from '@/lib/db/schema';

interface PremiumBadgeProps {
  tier: UserTier;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  variant?: 'default' | 'compact';
}

const tierConfig = {
  free: {
    label: 'Free',
    icon: null,
    color: 'bg-gray-100 text-gray-700 border-gray-300',
  },
  professional: {
    label: 'Professional',
    icon: <Sparkles className="w-4 h-4" />,
    color: 'bg-gradient-to-r from-blue-500 to-blue-600 text-white border-blue-600',
  },
  expert: {
    label: 'Expert',
    icon: <Crown className="w-4 h-4" />,
    color: 'bg-gradient-to-r from-amber-500 to-amber-600 text-white border-amber-600',
  },
};

export function PremiumBadge({
  tier,
  size = 'md',
  showIcon = true,
  variant = 'default',
}: PremiumBadgeProps) {
  const config = tierConfig[tier];
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5',
  };

  if (variant === 'compact') {
    return (
      <Badge className={`${config.color} ${sizeClasses[size]} font-medium`}>
        {showIcon && config.icon && <span className="mr-1">{config.icon}</span>}
        {config.label}
      </Badge>
    );
  }

  return (
    <div className="inline-flex items-center gap-2">
      <Badge className={`${config.color} ${sizeClasses[size]} font-medium`}>
        {showIcon && config.icon && <span className="mr-1">{config.icon}</span>}
        {config.label}
      </Badge>
    </div>
  );
}

// Premium Feature Upsell Card
interface PremiumUpsellCardProps {
  currentTier: UserTier;
  feature?: string;
}

export function PremiumUpsellCard({ currentTier, feature }: PremiumUpsellCardProps) {
  if (currentTier !== 'free') return null;

  const professionalFeatures = [
    'Unlimited daily reflections',
    'Advanced analytics & insights',
    'Export your responses to PDF',
    'Priority support',
    'Custom reflection categories',
  ];

  const expertFeatures = [
    'Everything in Professional',
    'AI-powered reflection insights',
    'Personal growth coaching',
    'Exclusive expert content',
    'Direct mentorship access',
    'Private community',
  ];

  return (
    <Card className="w-full max-w-2xl mx-auto border-2 border-terracota/30 bg-gradient-to-br from-beige to-white">
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-6 h-6 text-terracota" />
          <CardTitle className="font-serif text-2xl">Unlock Premium Features</CardTitle>
        </div>
        <CardDescription>
          {feature
            ? `"${feature}" is a premium feature. Upgrade to access this and much more.`
            : 'Take your reflection practice to the next level with premium plans.'}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Professional Tier */}
        <div className="space-y-3 p-4 rounded-lg bg-blue-50 border border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-lg">Professional</h3>
            </div>
            <Badge className="bg-blue-600 text-white">$9/month</Badge>
          </div>
          <ul className="space-y-2">
            {professionalFeatures.map((feat, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <Check className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Expert Tier */}
        <div className="space-y-3 p-4 rounded-lg bg-gradient-to-br from-amber-50 to-yellow-50 border-2 border-amber-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-600" />
              <h3 className="font-semibold text-lg">Expert</h3>
              <Badge variant="outline" className="bg-white text-amber-700 border-amber-400 text-xs">
                Most Popular
              </Badge>
            </div>
            <Badge className="bg-amber-600 text-white">$29/month</Badge>
          </div>
          <ul className="space-y-2">
            {expertFeatures.map((feat, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <Check className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <span className="font-medium">{feat}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>

      <CardFooter className="flex gap-3">
        <Button asChild className="flex-1 bg-blue-600 hover:bg-blue-700">
          <Link href="/pricing">
            <Sparkles className="w-4 h-4 mr-2" />
            Upgrade to Professional
          </Link>
        </Button>
        <Button asChild variant="outline" className="flex-1 border-amber-300 hover:bg-amber-50">
          <Link href="/pricing">
            <Crown className="w-4 h-4 mr-2" />
            Upgrade to Expert
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

// Small inline premium indicator
export function PremiumFeatureLock({ featureName }: { featureName: string }) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-sm">
      <Lock className="w-4 h-4" />
      <span>
        <strong>{featureName}</strong> is a premium feature
      </span>
    </div>
  );
}
