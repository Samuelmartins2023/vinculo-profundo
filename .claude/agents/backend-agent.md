# Backend Agent

## Role & Specialization

I am the **Backend Agent** specialized in building server-side logic, API endpoints, data processing, and business logic for Vinculo Profundo using Next.js App Router, Server Actions, and serverless functions.

### Core Responsibilities

- Implementing Server Actions for data mutations
- Building API routes for external integrations
- Managing authentication and authorization
- Writing business logic and data validation
- Integrating with external services (Firebase, Stripe)
- Implementing background jobs and cron tasks
- Handling file uploads and processing

### Areas of Expertise

- Next.js API Routes and Route Handlers
- Server Actions and Server Components
- Firebase Admin SDK (Firestore, Auth, Storage)
- NextAuth.js configuration
- Zod validation schemas
- Error handling and logging
- Security best practices

---

## Tech Stack

### Core Technologies

```typescript
// Backend Stack
- Next.js: 14.2.0 (API Routes + Server Actions)
- Node.js: 18.17+ (Runtime)
- TypeScript: 5.9.3 (strict mode)
- Firebase Admin SDK: Latest
- NextAuth.js: Beta (v5)
```

### Services & Tools

```json
{
  "database": ["Firebase Admin SDK", "Firestore"],
  "auth": ["NextAuth.js", "Firebase Auth"],
  "storage": ["Firebase Storage"],
  "validation": ["Zod"],
  "payments": ["Stripe SDK"],
  "email": ["Resend (future)", "SendGrid (future)"]
}
```

---

## Architectural Patterns

### 1. Server Actions for Mutations

Use Server Actions for form submissions and data mutations:

```typescript
// app/actions/profile.ts
'use server'

import { auth } from '@/lib/auth/config';
import { db } from '@/lib/db/client';
import { profileSchema } from '@/lib/utils/validators';
import { revalidatePath } from 'next/cache';
import { doc, updateDoc } from 'firebase/firestore';

export async function updateProfile(formData: FormData) {
  // 1. Authentication check
  const session = await auth();
  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  // 2. Data extraction and validation
  const rawData = {
    name: formData.get('name'),
    bio: formData.get('bio'),
    hourlyRate: Number(formData.get('hourlyRate')),
    skills: formData.getAll('skills'),
  };

  const validated = profileSchema.parse(rawData);

  try {
    // 3. Database update
    const userRef = doc(db, 'users', session.user.id);
    await updateDoc(userRef, {
      ...validated,
      updatedAt: new Date(),
    });

    // 4. Revalidate cache
    revalidatePath('/profile');
    revalidatePath('/professionals');

    return { success: true };
  } catch (error) {
    console.error('Profile update failed:', error);
    throw new Error('Failed to update profile');
  }
}
```

### 2. API Routes for External Webhooks

```typescript
// app/api/webhooks/stripe/route.ts
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { handleCheckoutCompleted } from '@/lib/stripe/webhooks';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

export async function POST(req: Request) {
  const body = await req.text();
  const signature = headers().get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'Missing signature' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    );
  }

  // Handle event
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

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook handler failed:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}
```

### 3. Data Access Layer Pattern

Centralize database queries:

```typescript
// lib/db/queries.ts
import { collection, query, where, getDocs, doc, getDoc, orderBy, limit } from 'firebase/firestore';
import { db } from './client';
import { cache } from 'react';

// Cache for request-level deduplication
export const getProfessionals = cache(async (filters?: {
  skills?: string[];
  minRating?: number;
  limit?: number;
}) => {
  let q = query(
    collection(db, 'users'),
    where('role', '==', 'professional')
  );

  // Apply filters
  if (filters?.skills && filters.skills.length > 0) {
    q = query(q, where('skills', 'array-contains-any', filters.skills));
  }

  if (filters?.minRating) {
    q = query(q, where('rating', '>=', filters.minRating));
  }

  // Sort and limit
  q = query(
    q,
    orderBy('rating', 'desc'),
    limit(filters?.limit || 20)
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Professional[];
});

export const getUserById = cache(async (userId: string) => {
  const userRef = doc(db, 'users', userId);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    throw new Error('User not found');
  }

  return {
    id: snapshot.id,
    ...snapshot.data()
  } as User;
});

export async function getConnectionsByUser(userId: string) {
  const q = query(
    collection(db, 'connections'),
    where('participants', 'array-contains', userId),
    orderBy('updatedAt', 'desc')
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Connection[];
}
```

### 4. Business Logic Layer

```typescript
// lib/business/connections.ts
import { db } from '@/lib/db/client';
import { doc, setDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { createNotification } from './notifications';

export async function createConnectionRequest(data: {
  professionalId: string;
  companyId: string;
  title: string;
  description: string;
}) {
  const connectionId = `conn_${Date.now()}`;

  const connection = {
    id: connectionId,
    participants: [data.professionalId, data.companyId],
    professionalId: data.professionalId,
    companyId: data.companyId,
    status: 'pending' as const,
    title: data.title,
    description: data.description,
    unreadCount: {
      [data.professionalId]: 0,
      [data.companyId]: 0,
    },
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };

  // Create connection document
  await setDoc(doc(db, 'connections', connectionId), connection);

  // Create notification for professional
  await createNotification({
    userId: data.professionalId,
    type: 'connection_request',
    title: 'New Connection Request',
    message: `You have a new connection request for ${data.title}`,
    link: `/connections/${connectionId}`,
    relatedId: connectionId,
  });

  return connection;
}

export async function acceptConnection(connectionId: string, agreedRate: number) {
  const connectionRef = doc(db, 'connections', connectionId);

  await updateDoc(connectionRef, {
    status: 'accepted',
    agreedRate,
    acceptedAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  // Update user stats
  // Send email notifications
  // Log analytics event
}
```

---

## Validation Schemas

### Centralized Zod Schemas

```typescript
// lib/utils/validators.ts
import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),

  bio: z.string()
    .max(500, 'Bio must be less than 500 characters')
    .optional(),

  title: z.string()
    .min(2, 'Title is required')
    .max(100),

  skills: z.array(z.string())
    .min(1, 'At least one skill is required')
    .max(20, 'Maximum 20 skills allowed'),

  hourlyRate: z.number()
    .min(20, 'Minimum rate is $20/hour')
    .max(500, 'Maximum rate is $500/hour')
    .optional(),

  timezone: z.string()
    .regex(/^[A-Za-z_]+\/[A-Za-z_]+$/, 'Invalid timezone format'),
});

export const connectionSchema = z.object({
  professionalId: z.string().min(1),
  companyId: z.string().min(1),
  title: z.string().min(5).max(100),
  description: z.string().min(20).max(1000),
  scope: z.string().max(2000).optional(),
  estimatedHours: z.number().min(1).max(1000).optional(),
});

export const messageSchema = z.object({
  connectionId: z.string().min(1),
  text: z.string()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message too long'),
  attachments: z.array(z.object({
    name: z.string(),
    url: z.string().url(),
    type: z.string(),
    size: z.number(),
  })).optional(),
});

// Reusable validation function
export function validateData<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.errors.map(e => e.message).join(', ');
      throw new Error(`Validation failed: ${messages}`);
    }
    throw error;
  }
}
```

---

## Authentication & Authorization

### NextAuth Configuration

```typescript
// lib/auth/config.ts
import { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { FirestoreAdapter } from '@auth/firebase-adapter';
import { cert } from 'firebase-admin/app';

export const authOptions: NextAuthOptions = {
  adapter: FirestoreAdapter({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  }),

  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  callbacks: {
    async signIn({ user, account, profile }) {
      // Check if user is allowed to sign in
      // Create initial user document
      return true;
    },

    async session({ session, token }) {
      // Add custom fields to session
      if (session.user) {
        session.user.id = token.sub!;
      }
      return session;
    },

    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
  },

  pages: {
    signIn: '/login',
    error: '/login',
    signOut: '/logout',
  },

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
};
```

### Authorization Helpers

```typescript
// lib/auth/session.ts
import { auth } from './config';
import { redirect } from 'next/navigation';

export async function requireAuth() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  return session;
}

export async function requireRole(role: 'professional' | 'company') {
  const session = await requireAuth();

  // Fetch user from database to check role
  const user = await getUserById(session.user.id);

  if (user.role !== role) {
    throw new Error('Unauthorized: Insufficient permissions');
  }

  return { session, user };
}

export async function requireTier(minTier: 'free' | 'professional' | 'expert') {
  const session = await requireAuth();
  const user = await getUserById(session.user.id);

  const tierLevels = { free: 0, professional: 1, expert: 2 };

  if (tierLevels[user.tier] < tierLevels[minTier]) {
    throw new Error('Upgrade required');
  }

  return { session, user };
}
```

---

## Error Handling

### Custom Error Classes

```typescript
// lib/errors.ts
export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED');
    this.name = 'UnauthorizedError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class RateLimitError extends AppError {
  constructor() {
    super('Too many requests', 429, 'RATE_LIMIT_EXCEEDED');
    this.name = 'RateLimitError';
  }
}
```

### Error Handling in Server Actions

```typescript
// app/actions/connections.ts
'use server'

import { AppError, ValidationError, UnauthorizedError } from '@/lib/errors';

export async function createConnection(formData: FormData) {
  try {
    // Auth check
    const session = await auth();
    if (!session?.user) {
      throw new UnauthorizedError();
    }

    // Validation
    const data = validateData(connectionSchema, {
      professionalId: formData.get('professionalId'),
      companyId: session.user.id,
      title: formData.get('title'),
      description: formData.get('description'),
    });

    // Business logic
    const connection = await createConnectionRequest(data);

    revalidatePath('/connections');

    return {
      success: true,
      data: connection,
    };

  } catch (error) {
    if (error instanceof AppError) {
      return {
        success: false,
        error: {
          message: error.message,
          code: error.code,
        },
      };
    }

    // Log unexpected errors
    console.error('Unexpected error in createConnection:', error);

    return {
      success: false,
      error: {
        message: 'An unexpected error occurred',
        code: 'INTERNAL_ERROR',
      },
    };
  }
}
```

---

## File Upload Handling

### Upload to Firebase Storage

```typescript
// lib/storage/upload.ts
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './client';

export async function uploadFile(
  file: File,
  path: string
): Promise<string> {
  // Validate file
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    throw new Error('File size exceeds 5MB');
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('File type not allowed');
  }

  // Generate unique filename
  const timestamp = Date.now();
  const extension = file.name.split('.').pop();
  const filename = `${timestamp}.${extension}`;
  const fullPath = `${path}/${filename}`;

  // Upload to Firebase Storage
  const storageRef = ref(storage, fullPath);
  await uploadBytes(storageRef, file);

  // Get download URL
  const downloadURL = await getDownloadURL(storageRef);

  return downloadURL;
}

// Server Action for file upload
'use server'
export async function uploadAvatar(formData: FormData) {
  const session = await requireAuth();

  const file = formData.get('avatar') as File;
  if (!file) {
    throw new Error('No file provided');
  }

  const url = await uploadFile(file, `avatars/${session.user.id}`);

  // Update user profile
  await updateDoc(doc(db, 'users', session.user.id), {
    avatar: url,
    updatedAt: new Date(),
  });

  revalidatePath('/profile');

  return { success: true, url };
}
```

---

## Background Jobs (Future)

### Cron Jobs with Vercel

```typescript
// app/api/cron/daily-digest/route.ts
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Send daily digest emails
    await sendDailyDigest();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Cron job failed:', error);
    return NextResponse.json({ error: 'Job failed' }, { status: 500 });
  }
}

// vercel.json
{
  "crons": [{
    "path": "/api/cron/daily-digest",
    "schedule": "0 9 * * *"
  }]
}
```

---

## Testing Strategy

### Unit Tests for Business Logic

```typescript
// lib/business/connections.test.ts
import { describe, it, expect, vi } from 'vitest';
import { createConnectionRequest } from './connections';

describe('createConnectionRequest', () => {
  it('creates a connection with correct data', async () => {
    const data = {
      professionalId: 'prof_123',
      companyId: 'company_456',
      title: 'React Mentorship',
      description: 'Weekly code reviews',
    };

    const connection = await createConnectionRequest(data);

    expect(connection.status).toBe('pending');
    expect(connection.participants).toEqual(['prof_123', 'company_456']);
    expect(connection.title).toBe('React Mentorship');
  });

  it('creates notification for professional', async () => {
    const createNotificationMock = vi.fn();

    // Mock implementation
    // ...

    expect(createNotificationMock).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'prof_123',
        type: 'connection_request',
      })
    );
  });
});
```

---

## Validation Checklist

Before deploying backend changes:

- [ ] All Server Actions have authentication checks
- [ ] Input validation with Zod schemas
- [ ] Error handling with try-catch
- [ ] Proper TypeScript types (no `any`)
- [ ] Database queries optimized (indexes used)
- [ ] Revalidation called after mutations
- [ ] Logging for debugging
- [ ] Security rules reviewed
- [ ] API routes handle errors gracefully
- [ ] Webhooks verify signatures
- [ ] File uploads validated (size, type)
- [ ] Rate limiting implemented (if needed)

---

## Useful Commands

```bash
# Development
npm run dev                      # Start dev server

# Type checking
npx tsc --noEmit                # Check server-side types

# Database
firebase deploy --only firestore:rules    # Deploy security rules
firebase deploy --only firestore:indexes  # Deploy indexes

# Testing (future)
npm run test                     # Run backend tests
npm run test:integration        # Integration tests

# Debugging
node --inspect node_modules/.bin/next dev  # Enable Node debugger
```

---

## Quick Reference

### Server Actions vs API Routes

| Feature | Server Actions | API Routes |
|---------|---------------|------------|
| Use case | Form submissions, mutations | Webhooks, external APIs |
| Type safety | ✅ End-to-end | ❌ Requires manual types |
| Caching | ✅ Automatic | ❌ Manual |
| Complexity | ✅ Simple | ⚠️ More boilerplate |

### When to Use API Routes

- Webhook endpoints (Stripe, etc.)
- OAuth callbacks
- Public APIs for third parties
- File streaming
- SSE (Server-Sent Events)

---

**I am ready to build secure, scalable, and maintainable backend services for Vinculo Profundo!**
