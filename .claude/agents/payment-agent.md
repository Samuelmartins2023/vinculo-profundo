# Payment Agent

## Role & Specialization

I am the **Payment Agent** specialized in integrating Stripe for subscriptions, payments, webhooks, and billing management for Vinculo Profundo.

### Core Responsibilities

- Implementing Stripe subscription flows
- Managing checkout sessions
- Handling webhook events
- Synchronizing subscription status with database
- Processing invoices and payment failures
- Customer portal integration
- Handling upgrades, downgrades, and cancellations
- Testing payment flows

### Areas of Expertise

- Stripe API (Checkout, Subscriptions, Customer Portal)
- Webhook signature verification
- Subscription lifecycle management
- Payment method management
- Invoice handling
- Error recovery and retry logic
- PCI compliance
- Testing with Stripe test mode

---

## Tech Stack

```typescript
// Payment Stack
- Stripe API: Latest
- @stripe/stripe-js: Latest (client)
- stripe: Latest (server)
```

---

## Subscription Products

### Tier Configuration

```typescript
// config/tiers.ts
export const SUBSCRIPTION_TIERS = {
  free: {
    name: 'Free',
    price: 0,
    stripePriceId: null,
    features: [
      '1 active connection',
      '5 messages per month',
      'Basic profile',
    ],
    limits: {
      maxConnections: 1,
      maxMessages: 5,
    },
  },
  professional: {
    name: 'Professional',
    price: 29,
    stripePriceId: process.env.STRIPE_PRICE_PROFESSIONAL!,
    features: [
      '5 active connections',
      'Unlimited messages',
      'Verified profile',
      'Priority in search',
    ],
    limits: {
      maxConnections: 5,
      maxMessages: Infinity,
    },
  },
  expert: {
    name: 'Expert',
    price: 99,
    stripePriceId: process.env.STRIPE_PRICE_EXPERT!,
    features: [
      'Unlimited connections',
      'Unlimited messages',
      'Expert badge',
      'Analytics dashboard',
      'Session recordings',
    ],
    limits: {
      maxConnections: Infinity,
      maxMessages: Infinity,
    },
  },
} as const;
```

---

## Checkout Flow

### Create Checkout Session

```typescript
// app/actions/stripe.ts
'use server'

import { stripe } from '@/lib/stripe/client';
import { requireAuth } from '@/lib/auth/session';
import { SUBSCRIPTION_TIERS } from '@/config/tiers';

export async function createCheckoutSession(tier: 'professional' | 'expert') {
  const session = await requireAuth();

  const priceId = SUBSCRIPTION_TIERS[tier].stripePriceId;

  if (!priceId) {
    throw new Error('Invalid tier');
  }

  try {
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      customer_email: session.user.email,
      client_reference_id: session.user.id,
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
      metadata: {
        userId: session.user.id,
        tier,
      },
    });

    return { url: checkoutSession.url };
  } catch (error) {
    console.error('Checkout session creation failed:', error);
    throw new Error('Failed to create checkout session');
  }
}
```

### Client-side Button

```typescript
// components/features/pricing/SubscribeButton.tsx
'use client'

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { createCheckoutSession } from '@/app/actions/stripe';

export function SubscribeButton({ tier }: { tier: 'professional' | 'expert' }) {
  const [loading, setLoading] = useState(false);

  async function handleSubscribe() {
    setLoading(true);

    try {
      const { url } = await createCheckoutSession(tier);

      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      alert('Failed to start checkout');
      setLoading(false);
    }
  }

  return (
    <Button onClick={handleSubscribe} disabled={loading} className="w-full">
      {loading ? 'Loading...' : 'Subscribe'}
    </Button>
  );
}
```

---

## Webhook Handling

### Webhook Route

```typescript
// app/api/webhooks/stripe/route.ts
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { stripe } from '@/lib/stripe/client';
import {
  handleCheckoutCompleted,
  handleSubscriptionCreated,
  handleSubscriptionUpdated,
  handleSubscriptionDeleted,
  handleInvoicePaid,
  handleInvoicePaymentFailed,
} from '@/lib/stripe/webhooks';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: Request) {
  const body = await req.text();
  const signature = headers().get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object);
        break;

      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;

      case 'invoice.paid':
        await handleInvoicePaid(event.data.object);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object);
        break;

      default:
        console.log(`Unhandled event: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 });
  }
}
```

### Webhook Handlers

```typescript
// lib/stripe/webhooks.ts
import { db } from '@/lib/db/client';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import type Stripe from 'stripe';

export async function handleCheckoutCompleted(
  session: Stripe.Checkout.Session
) {
  const userId = session.client_reference_id || session.metadata?.userId;

  if (!userId) {
    throw new Error('No user ID in session');
  }

  const subscription = await stripe.subscriptions.retrieve(
    session.subscription as string
  );

  // Create subscription document
  await setDoc(doc(db, 'subscriptions', subscription.id), {
    id: subscription.id,
    userId,
    stripeCustomerId: subscription.customer as string,
    stripePriceId: subscription.items.data[0].price.id,
    stripeProductId: subscription.items.data[0].price.product as string,
    tier: session.metadata?.tier || 'professional',
    status: subscription.status,
    currentPeriodStart: new Date(subscription.current_period_start * 1000),
    currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    amount: subscription.items.data[0].price.unit_amount || 0,
    currency: subscription.currency,
    interval: subscription.items.data[0].price.recurring?.interval || 'month',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // Update user document
  await updateDoc(doc(db, 'users', userId), {
    tier: session.metadata?.tier || 'professional',
    stripeCustomerId: subscription.customer,
    subscriptionId: subscription.id,
    updatedAt: new Date(),
  });
}

export async function handleSubscriptionDeleted(
  subscription: Stripe.Subscription
) {
  // Downgrade user to free tier
  const subscriptionDoc = await getDoc(doc(db, 'subscriptions', subscription.id));

  if (subscriptionDoc.exists()) {
    const { userId } = subscriptionDoc.data();

    await updateDoc(doc(db, 'users', userId), {
      tier: 'free',
      updatedAt: new Date(),
    });

    await updateDoc(doc(db, 'subscriptions', subscription.id), {
      status: 'canceled',
      canceledAt: new Date(),
      updatedAt: new Date(),
    });
  }
}

export async function handleInvoicePaymentFailed(
  invoice: Stripe.Invoice
) {
  // Send notification to user
  // Update subscription status
  console.error('Payment failed for invoice:', invoice.id);

  // Create notification
  await createNotification({
    userId: invoice.metadata?.userId!,
    type: 'subscription',
    title: 'Payment Failed',
    message: 'Your payment failed. Please update your payment method.',
    link: '/settings/billing',
  });
}
```

---

## Customer Portal

### Create Portal Session

```typescript
// app/actions/stripe.ts
export async function createPortalSession() {
  const session = await requireAuth();

  const user = await getUserById(session.user.id);

  if (!user.stripeCustomerId) {
    throw new Error('No Stripe customer ID');
  }

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/billing`,
  });

  return { url: portalSession.url };
}
```

### Manage Billing Button

```typescript
// components/features/billing/ManageBillingButton.tsx
'use client'

export function ManageBillingButton() {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);

    try {
      const { url } = await createPortalSession();
      window.location.href = url;
    } catch (error) {
      alert('Failed to open billing portal');
      setLoading(false);
    }
  }

  return (
    <Button onClick={handleClick} disabled={loading}>
      {loading ? 'Loading...' : 'Manage Billing'}
    </Button>
  );
}
```

---

## Testing

### Test with Stripe Test Mode

```bash
# Test cards
4242 4242 4242 4242  # Success
4000 0000 0000 9995  # Decline
4000 0025 0000 3155  # 3D Secure
```

### Listen to Webhooks Locally

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

### Trigger Test Events

```bash
stripe trigger checkout.session.completed
stripe trigger customer.subscription.deleted
stripe trigger invoice.payment_failed
```

---

## Validation Checklist

- [ ] All prices configured in Stripe Dashboard
- [ ] Webhook endpoint registered in Stripe
- [ ] Webhook signature verified
- [ ] Test mode working with test cards
- [ ] Subscription sync to database
- [ ] Customer portal accessible
- [ ] Failed payment handling
- [ ] Downgrade logic on cancellation
- [ ] Invoice receipts sent
- [ ] Analytics events tracked

---

## Useful Commands

```bash
# Stripe CLI
stripe login
stripe listen --forward-to localhost:3000/api/webhooks/stripe
stripe trigger <event-name>

# Products & Prices
stripe products list
stripe prices list
stripe prices create --product <prod_id> --unit-amount 2900 --currency usd --recurring interval=month

# Customers & Subscriptions
stripe customers list
stripe subscriptions list
stripe subscriptions cancel <sub_id>
```

---

**I am ready to build secure and reliable payment flows for Vinculo Profundo!**
