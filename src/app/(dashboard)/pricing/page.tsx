import { auth } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';
import { getUserTier } from '@/lib/db/queries';
import { PricingCard } from '@/components/features/pricing/PricingCard';
import { Badge } from '@/components/ui/badge';

export const metadata = {
  title: 'Pricing | Vinculo Profundo',
  description: 'Choose the plan that fits your needs',
};

export default async function PricingPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  const currentTier = await getUserTier(session.user.id);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-serif font-bold">
          Choose Your Plan
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Start with our free plan or unlock premium features to deepen your reflection practice
        </p>
        <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <span>Currently on:</span>
          <Badge variant="outline" className="capitalize">
            {currentTier} Plan
          </Badge>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {/* Free Plan */}
        <PricingCard
          name="Free"
          price="€0"
          period="forever"
          description="Perfect for getting started with daily reflections"
          features={[
            '1 daily reflection question',
            'Basic response tracking',
            'Streak counter',
            'Monthly progress stats',
            'Email support',
          ]}
          limitations={[
            'Limited to 1 question per day',
            'No question library access',
            'Basic analytics only',
          ]}
          buttonText="Current Plan"
          buttonDisabled={currentTier === 'free'}
          isCurrent={currentTier === 'free'}
          tier="free"
        />

        {/* Professional Plan */}
        <PricingCard
          name="Professional"
          price="€4.99"
          period="per month"
          description="For serious practitioners seeking deeper insights"
          features={[
            'Unlimited daily reflections',
            'Access to full question library (50+ questions)',
            'Filter questions by category',
            'Advanced progress analytics',
            'Export responses to PDF',
            'Priority email support',
            'No ads',
          ]}
          buttonText={currentTier === 'professional' ? 'Current Plan' : 'Upgrade to Professional'}
          buttonDisabled={currentTier === 'professional' || currentTier === 'expert'}
          isCurrent={currentTier === 'professional'}
          isPopular={true}
          tier="professional"
          priceId={process.env.NEXT_PUBLIC_STRIPE_PROFESSIONAL_PRICE_ID!}
        />

        {/* Expert Plan */}
        <PricingCard
          name="Expert"
          price="€9.99"
          period="per month"
          description="For those committed to transformative growth"
          features={[
            'Everything in Professional',
            'AI-powered reflection insights',
            'Personalized question recommendations',
            'Growth tracking & trends',
            'Weekly reflection summaries',
            'Direct coaching support',
            'Private community access',
            'Early access to new features',
          ]}
          buttonText={currentTier === 'expert' ? 'Current Plan' : 'Upgrade to Expert'}
          buttonDisabled={currentTier === 'expert'}
          isCurrent={currentTier === 'expert'}
          tier="expert"
          priceId={process.env.NEXT_PUBLIC_STRIPE_EXPERT_PRICE_ID!}
        />
      </div>

      {/* FAQ Section */}
      <div className="max-w-3xl mx-auto pt-12 border-t">
        <h2 className="text-2xl font-serif font-bold mb-6 text-center">
          Frequently Asked Questions
        </h2>
        <div className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Can I cancel anytime?</h3>
            <p className="text-muted-foreground text-sm">
              Yes! You can cancel your subscription at any time from your settings page.
              You'll continue to have access until the end of your current billing period.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">What payment methods do you accept?</h3>
            <p className="text-muted-foreground text-sm">
              We accept all major credit cards (Visa, Mastercard, American Express) through Stripe's secure payment processing.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Can I upgrade or downgrade later?</h3>
            <p className="text-muted-foreground text-sm">
              Absolutely! You can upgrade to a higher plan at any time. When downgrading, changes will take effect at the end of your current billing cycle.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Is there a free trial?</h3>
            <p className="text-muted-foreground text-sm">
              Our free plan is available forever with no credit card required. Try it first, then upgrade when you're ready for more features.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
