import { auth } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PremiumBadge } from '@/components/features/PremiumBadge';
import { getUserTier } from '@/lib/db/queries';
import { SubscriptionManagement } from '@/components/features/settings/SubscriptionManagement';
import { getDb } from '@/lib/db/firebase';
import type { User } from '@/lib/db/schema';

export const metadata = {
  title: 'Settings | Vinculo Profundo',
  description: 'Manage your account settings',
};

async function getSubscriptionInfo(userId: string) {
  try {
    const db = getDb();
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) return null;

    const userData = userDoc.data() as User;

    if (!userData.subscriptionId) return null;

    const subscriptionDoc = await db.collection('subscriptions').doc(userData.subscriptionId).get();

    if (!subscriptionDoc.exists) return null;

    return {
      ...subscriptionDoc.data(),
      id: subscriptionDoc.id,
    };
  } catch (error) {
    console.error('Error fetching subscription:', error);
    return null;
  }
}

export default async function SettingsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  const tier = await getUserTier(session.user.id);
  const subscription = await getSubscriptionInfo(session.user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">
          Settings
        </h1>
        <p className="text-muted-foreground">
          Manage your account and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Your account information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Name</label>
              <p className="text-base">{session.user.name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Email</label>
              <p className="text-base">{session.user.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Account Type</label>
              <div className="mt-1">
                <PremiumBadge tier={tier} size="sm" variant="compact" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Card */}
        <SubscriptionManagement
          tier={tier}
          subscription={subscription}
        />
      </div>
    </div>
  );
}
