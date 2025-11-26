import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth';
import { createPortalSession } from '@/lib/stripe/stripe';
import { getDb } from '@/lib/db/firebase';
import type { User } from '@/lib/db/schema';

export async function POST(req: NextRequest) {
  try {
    // Verify authentication
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Get user from database
    const db = getDb();
    const userDoc = await db.collection('users').doc(session.user.id).get();

    if (!userDoc.exists) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const userData = userDoc.data() as User;

    if (!userData.stripeCustomerId) {
      return NextResponse.json(
        { error: 'No Stripe customer ID found. Please subscribe first.' },
        { status: 400 }
      );
    }

    // Get base URL
    const origin = req.headers.get('origin') || 'http://localhost:3000';

    // Create portal session
    const portalSession = await createPortalSession({
      customerId: userData.stripeCustomerId,
      returnUrl: `${origin}/settings`,
    });

    return NextResponse.json({ url: portalSession.url });
  } catch (error) {
    console.error('Error creating portal session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
