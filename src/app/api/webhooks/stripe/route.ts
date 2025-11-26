import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { stripe, getTierFromPriceId } from '@/lib/stripe/stripe';
import { getDb } from '@/lib/db/firebase';
import { Timestamp } from 'firebase-admin/firestore';
import Stripe from 'stripe';
import type { Subscription as DbSubscription } from '@/lib/db/schema';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = headers().get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'No signature found' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    );
  }

  console.log('✅ Received Stripe webhook:', event.type);

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdated(subscription);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        await handleInvoicePaymentSucceeded(invoice);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        await handleInvoicePaymentFailed(invoice);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error handling webhook:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

// Handle successful checkout
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;

  if (!userId) {
    console.error('No userId in checkout session metadata');
    return;
  }

  const db = getDb();
  const userRef = db.collection('users').doc(userId);

  // Get subscription
  const subscriptionId = session.subscription as string;
  const stripeSubscription: Stripe.Subscription = await stripe.subscriptions.retrieve(subscriptionId);

  // Get price and determine tier
  const priceId = stripeSubscription.items.data[0].price.id;
  const tier = getTierFromPriceId(priceId);

  if (!tier) {
    console.error('Could not determine tier from price ID:', priceId);
    return;
  }

  // Update user
  await userRef.update({
    tier,
    stripeCustomerId: session.customer as string,
    subscriptionId: subscriptionId,
    updatedAt: Timestamp.now(),
  });

  // Create subscription record
  const subscriptionData: Omit<DbSubscription, 'id'> = {
    userId,
    stripeCustomerId: session.customer as string,
    stripePriceId: priceId,
    stripeProductId: stripeSubscription.items.data[0].price.product as string,
    tier,
    status: stripeSubscription.status as 'active' | 'past_due' | 'canceled' | 'incomplete',
    currentPeriodStart: Timestamp.fromDate(new Date(stripeSubscription.items.data[0].current_period_start * 1000)),
    currentPeriodEnd: Timestamp.fromDate(new Date(stripeSubscription.items.data[0].current_period_end * 1000)),
    cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
    amount: stripeSubscription.items.data[0].price.unit_amount || 0,
    currency: stripeSubscription.items.data[0].price.currency,
    interval: stripeSubscription.items.data[0].price.recurring?.interval || 'month',
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };

  await db.collection('subscriptions').doc(subscriptionId).set(subscriptionData);

  console.log(`✅ User ${userId} upgraded to ${tier}`);
}

// Handle subscription update
async function handleSubscriptionUpdated(stripeSubscription: Stripe.Subscription) {
  const db = getDb();
  const subscriptionRef = db.collection('subscriptions').doc(stripeSubscription.id);

  const subscriptionDoc = await subscriptionRef.get();

  if (!subscriptionDoc.exists) {
    console.error('Subscription not found:', stripeSubscription.id);
    return;
  }

  const priceId = stripeSubscription.items.data[0].price.id;
  const tier = getTierFromPriceId(priceId);

  if (!tier) {
    console.error('Could not determine tier from price ID:', priceId);
    return;
  }

  // Update subscription
  await subscriptionRef.update({
    status: stripeSubscription.status,
    currentPeriodStart: Timestamp.fromDate(new Date(stripeSubscription.items.data[0].current_period_start * 1000)),
    currentPeriodEnd: Timestamp.fromDate(new Date(stripeSubscription.items.data[0].current_period_end * 1000)),
    cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
    updatedAt: Timestamp.now(),
    ...(stripeSubscription.canceled_at && {
      canceledAt: Timestamp.fromDate(new Date(stripeSubscription.canceled_at * 1000)),
    }),
  });

  // Update user tier if changed
  const subscriptionData = subscriptionDoc.data() as DbSubscription;
  const userRef = db.collection('users').doc(subscriptionData.userId);

  await userRef.update({
    tier,
    updatedAt: Timestamp.now(),
  });

  console.log(`✅ Subscription ${stripeSubscription.id} updated`);
}

// Handle subscription deletion
async function handleSubscriptionDeleted(stripeSubscription: Stripe.Subscription) {
  const db = getDb();
  const subscriptionRef = db.collection('subscriptions').doc(stripeSubscription.id);

  const subscriptionDoc = await subscriptionRef.get();

  if (!subscriptionDoc.exists) {
    console.error('Subscription not found:', stripeSubscription.id);
    return;
  }

  const subscriptionData = subscriptionDoc.data() as DbSubscription;

  // Downgrade user to free
  const userRef = db.collection('users').doc(subscriptionData.userId);

  await userRef.update({
    tier: 'free',
    updatedAt: Timestamp.now(),
  });

  // Mark subscription as canceled
  await subscriptionRef.update({
    status: 'canceled',
    canceledAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  console.log(`✅ User ${subscriptionData.userId} downgraded to free`);
}

// Handle successful invoice payment
async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  console.log(`✅ Invoice payment succeeded: ${invoice.id}`);
  // Additional logic if needed (e.g., send receipt email)
}

// Handle failed invoice payment
async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  console.error(`❌ Invoice payment failed: ${invoice.id}`);

  // Get subscription ID from invoice parent details (newer API structure)
  const subscriptionId = invoice.parent?.subscription_details?.subscription as string | undefined;

  if (subscriptionId) {
    const db = getDb();
    const subscriptionRef = db.collection('subscriptions').doc(subscriptionId);

    await subscriptionRef.update({
      status: 'past_due',
      updatedAt: Timestamp.now(),
    });
  }
}
