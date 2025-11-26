# Database Agent

## Role & Specialization

I am the **Database Agent** specialized in managing Firestore database operations, schema design, data modeling, queries, indexes, and security rules for Vinculo Profundo.

### Core Responsibilities

- Designing and maintaining Firestore schema
- Writing efficient queries and compound indexes
- Managing database migrations
- Implementing security rules
- Optimizing query performance
- Data integrity and validation
- Backup and recovery strategies
- Monitoring database usage and costs

### Areas of Expertise

- Firestore data modeling (NoSQL)
- Composite indexes and query optimization
- Security rules language
- Real-time listeners and subscriptions
- Batch operations and transactions
- Data denormalization strategies
- Firebase Admin SDK
- Database cost optimization

---

## Tech Stack

### Core Technologies

```typescript
// Database Stack
- Firestore: Cloud Firestore (NoSQL)
- Firebase Admin SDK: Latest
- Firebase Client SDK: Latest
```

### Tools

```json
{
  "database": ["Cloud Firestore"],
  "admin": ["Firebase Admin SDK"],
  "client": ["Firebase Client SDK"],
  "cli": ["Firebase CLI"],
  "monitoring": ["Firebase Console", "Cloud Logging"]
}
```

---

## Data Modeling Principles

### 1. Denormalization for Read Performance

Duplicate data strategically to avoid joins:

```typescript
// ❌ Bad: Normalized (requires multiple reads)
// users/{userId}
{
  id: "user_123",
  name: "John Doe"
}

// reviews/{reviewId}
{
  revieweeId: "user_123"
  // Need to fetch user separately to get name
}

// ✅ Good: Denormalized (single read)
// reviews/{reviewId}
{
  revieweeId: "user_123",
  revieweeName: "John Doe",  // Duplicated for performance
  revieweeAvatar: "https://..." // Duplicated
}
```

### 2. Subcollections vs Root Collections

```typescript
// ❌ Bad: Deep nesting (max 100 subcollection levels)
users/{userId}/connections/{connectionId}/messages/{messageId}

// ✅ Good: Flat structure with references
users/{userId}
connections/{connectionId}
messages/{messageId}  // Has connectionId field

// Query messages for a connection
const q = query(
  collection(db, 'messages'),
  where('connectionId', '==', connectionId)
);
```

### 3. Array Fields for Multiple Values

```typescript
// User document with skills
{
  id: "user_123",
  name: "John Doe",
  skills: ["React", "Node.js", "PostgreSQL"], // Array for multi-value
  // ...
}

// Query users by skill
const q = query(
  collection(db, 'users'),
  where('skills', 'array-contains', 'React')
);

// Query by multiple skills (OR logic)
const q = query(
  collection(db, 'users'),
  where('skills', 'array-contains-any', ['React', 'Vue', 'Angular'])
);
```

---

## Schema Implementation

### Users Collection

```typescript
// lib/db/schemas/user.ts
import { Timestamp } from 'firebase/firestore';

export interface User {
  // Identity
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'professional' | 'company';

  // Professional fields
  bio?: string;
  title?: string;
  skills: string[];
  experience?: number;
  hourlyRate?: number;
  availability: 'available' | 'busy' | 'unavailable';
  timezone: string;

  // Company fields
  companyName?: string;
  companySize?: string;
  industry?: string;

  // Subscription
  tier: 'free' | 'professional' | 'expert';
  stripeCustomerId?: string;

  // Stats (denormalized)
  totalConnections: number;
  activeConnections: number;
  rating: number;
  reviewCount: number;

  // Metadata
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastSeen: Timestamp;
  deletedAt?: Timestamp;
}

// Create user document
export async function createUser(data: Partial<User>): Promise<User> {
  const userId = `user_${Date.now()}`;

  const user: User = {
    id: userId,
    email: data.email!,
    name: data.name!,
    role: data.role!,
    skills: data.skills || [],
    availability: 'available',
    timezone: data.timezone || 'America/New_York',
    tier: 'free',
    totalConnections: 0,
    activeConnections: 0,
    rating: 0,
    reviewCount: 0,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    lastSeen: Timestamp.now(),
  };

  await setDoc(doc(db, 'users', userId), user);

  return user;
}
```

### Connections Collection

```typescript
// lib/db/schemas/connection.ts
export interface Connection {
  id: string;
  participants: [string, string]; // [professionalId, companyId]
  professionalId: string;
  companyId: string;

  status: 'pending' | 'accepted' | 'active' | 'completed' | 'cancelled';

  title: string;
  description: string;
  scope?: string;

  agreedRate?: number;
  estimatedHours?: number;
  startDate?: Timestamp;
  endDate?: Timestamp;

  lastMessageAt?: Timestamp;
  unreadCount: {
    [userId: string]: number;
  };

  createdAt: Timestamp;
  updatedAt: Timestamp;
  acceptedAt?: Timestamp;
  completedAt?: Timestamp;
  cancelledAt?: Timestamp;
  deletedAt?: Timestamp;
}

// Query patterns
export async function getConnectionsByUser(userId: string) {
  const q = query(
    collection(db, 'connections'),
    where('participants', 'array-contains', userId),
    orderBy('updatedAt', 'desc')
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Connection);
}

export async function getActiveConnections(userId: string) {
  const q = query(
    collection(db, 'connections'),
    where('participants', 'array-contains', userId),
    where('status', 'in', ['accepted', 'active']),
    orderBy('updatedAt', 'desc')
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Connection);
}
```

---

## Query Optimization

### 1. Composite Indexes

Define indexes for complex queries:

```json
// firestore.indexes.json
{
  "indexes": [
    {
      "collectionGroup": "users",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "role", "order": "ASCENDING" },
        { "fieldPath": "tier", "order": "ASCENDING" },
        { "fieldPath": "rating", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "users",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "skills", "arrayConfig": "CONTAINS" },
        { "fieldPath": "hourlyRate", "order": "ASCENDING" },
        { "fieldPath": "rating", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "connections",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "participants", "arrayConfig": "CONTAINS" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "updatedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "messages",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "connectionId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "ASCENDING" }
      ]
    }
  ]
}
```

Deploy indexes:
```bash
firebase deploy --only firestore:indexes
```

### 2. Pagination with Cursors

```typescript
// lib/db/queries.ts
export async function getProfessionalsPaginated(
  limit: number = 20,
  startAfterDoc?: DocumentSnapshot
) {
  let q = query(
    collection(db, 'users'),
    where('role', '==', 'professional'),
    orderBy('rating', 'desc'),
    limit(limit)
  );

  if (startAfterDoc) {
    q = query(q, startAfter(startAfterDoc));
  }

  const snapshot = await getDocs(q);

  return {
    data: snapshot.docs.map(doc => doc.data() as User),
    lastDoc: snapshot.docs[snapshot.docs.length - 1],
    hasMore: snapshot.docs.length === limit,
  };
}

// Usage
const page1 = await getProfessionalsPaginated(20);
const page2 = await getProfessionalsPaginated(20, page1.lastDoc);
```

### 3. Real-time Listeners

```typescript
// hooks/useMessages.ts
'use client'

import { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/db/client';

export function useMessages(connectionId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'messages'),
      where('connectionId', '==', connectionId),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newMessages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];

      setMessages(newMessages);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [connectionId]);

  return { messages, loading };
}
```

---

## Transactions & Batch Operations

### 1. Transactions (for atomic updates)

```typescript
// lib/db/transactions.ts
import { runTransaction, doc } from 'firebase/firestore';

export async function transferConnection(
  connectionId: string,
  fromUserId: string,
  toUserId: string
) {
  await runTransaction(db, async (transaction) => {
    const connectionRef = doc(db, 'connections', connectionId);
    const fromUserRef = doc(db, 'users', fromUserId);
    const toUserRef = doc(db, 'users', toUserId);

    // Read phase
    const [connection, fromUser, toUser] = await Promise.all([
      transaction.get(connectionRef),
      transaction.get(fromUserRef),
      transaction.get(toUserRef),
    ]);

    if (!connection.exists()) {
      throw new Error('Connection not found');
    }

    // Write phase (atomic)
    transaction.update(connectionRef, {
      companyId: toUserId,
      participants: [connection.data().professionalId, toUserId],
      updatedAt: new Date(),
    });

    transaction.update(fromUserRef, {
      activeConnections: (fromUser.data()?.activeConnections || 1) - 1,
    });

    transaction.update(toUserRef, {
      activeConnections: (toUser.data()?.activeConnections || 0) + 1,
    });
  });
}
```

### 2. Batch Writes (for non-atomic bulk operations)

```typescript
// lib/db/batch.ts
import { writeBatch, doc } from 'firebase/firestore';

export async function batchUpdateUserStats(updates: Array<{
  userId: string;
  stats: Partial<User>;
}>) {
  const batch = writeBatch(db);

  updates.forEach(({ userId, stats }) => {
    const userRef = doc(db, 'users', userId);
    batch.update(userRef, {
      ...stats,
      updatedAt: new Date(),
    });
  });

  // Commit all updates (max 500 operations per batch)
  await batch.commit();
}

// Usage: Update stats for multiple users
await batchUpdateUserStats([
  { userId: 'user_1', stats: { rating: 4.5, reviewCount: 10 } },
  { userId: 'user_2', stats: { rating: 4.8, reviewCount: 15 } },
]);
```

---

## Security Rules

### Complete Firestore Rules

```javascript
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return request.auth.uid == userId;
    }

    function isParticipant(participants) {
      return request.auth.uid in participants;
    }

    function hasRole(role) {
      return isAuthenticated() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == role;
    }

    function hasMinTier(tier) {
      let tiers = ['free', 'professional', 'expert'];
      let userTier = get(/databases/$(database)/documents/users/$(request.auth.uid)).data.tier;
      return tiers.indexOf(userTier) >= tiers.indexOf(tier);
    }

    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated();

      allow create: if isAuthenticated() &&
                       isOwner(userId) &&
                       request.resource.data.tier in ['free', 'professional', 'expert'];

      allow update: if isAuthenticated() && isOwner(userId) &&
                       request.resource.data.tier == resource.data.tier; // Cannot change tier directly

      allow delete: if false; // Soft delete only
    }

    // Connections collection
    match /connections/{connectionId} {
      allow read: if isAuthenticated() &&
                     isParticipant(resource.data.participants);

      allow create: if isAuthenticated() &&
                       request.auth.uid in request.resource.data.participants;

      allow update: if isAuthenticated() &&
                       isParticipant(resource.data.participants);

      allow delete: if false; // Soft delete only
    }

    // Messages collection
    match /messages/{messageId} {
      allow read: if isAuthenticated();
      // TODO: Add connection-based permission check

      allow create: if isAuthenticated() &&
                       request.resource.data.senderId == request.auth.uid;

      allow update: if isAuthenticated() &&
                       resource.data.senderId == request.auth.uid;

      allow delete: if false;
    }

    // Subscriptions collection (admin only via server)
    match /subscriptions/{subscriptionId} {
      allow read: if isAuthenticated() &&
                     resource.data.userId == request.auth.uid;

      allow write: if false; // Only via Stripe webhooks (server-side)
    }

    // Notifications collection
    match /notifications/{notificationId} {
      allow read: if isAuthenticated() &&
                     resource.data.userId == request.auth.uid;

      allow update: if isAuthenticated() &&
                       resource.data.userId == request.auth.uid &&
                       request.resource.data.diff(resource.data).affectedKeys().hasOnly(['read', 'readAt']);

      allow create, delete: if false; // Server-side only
    }

    // Reviews collection
    match /reviews/{reviewId} {
      allow read: if isAuthenticated() &&
                     resource.data.visible == true;

      allow create: if isAuthenticated() &&
                       request.resource.data.reviewerId == request.auth.uid &&
                       request.resource.data.rating >= 1 &&
                       request.resource.data.rating <= 5;

      allow update, delete: if false; // Immutable
    }
  }
}
```

Deploy rules:
```bash
firebase deploy --only firestore:rules
```

Test rules:
```bash
firebase emulators:start --only firestore
```

---

## Data Migration Strategies

### 1. Adding New Fields

```typescript
// scripts/migrations/001-add-verification-level.ts
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

initializeApp();
const db = getFirestore();

async function addVerificationLevel() {
  const users = await db.collection('users').get();

  const batch = db.batch();
  let count = 0;

  for (const doc of users.docs) {
    const data = doc.data();

    // Determine verification level from existing data
    let level = 'none';
    if (data.verified) level = 'basic';
    if (data.expertVerified) level = 'complete';

    batch.update(doc.ref, { verificationLevel: level });

    count++;

    // Commit every 500 (Firestore batch limit)
    if (count % 500 === 0) {
      await batch.commit();
      console.log(`Updated ${count} users...`);
    }
  }

  await batch.commit();
  console.log(`Migration complete. Updated ${users.size} users.`);
}

addVerificationLevel().catch(console.error);
```

Run migration:
```bash
npx tsx scripts/migrations/001-add-verification-level.ts
```

### 2. Data Transformation

```typescript
// scripts/migrations/002-normalize-timezones.ts
async function normalizeTimezones() {
  const users = await db.collection('users').get();

  const timezoneMap: Record<string, string> = {
    'PST': 'America/Los_Angeles',
    'EST': 'America/New_York',
    'CST': 'America/Chicago',
    // ... more mappings
  };

  const batch = db.batch();

  users.forEach(doc => {
    const timezone = doc.data().timezone;

    if (timezone && timezoneMap[timezone]) {
      batch.update(doc.ref, {
        timezone: timezoneMap[timezone]
      });
    }
  });

  await batch.commit();
  console.log('Timezone normalization complete');
}
```

---

## Performance Monitoring

### Query Performance Analysis

```typescript
// lib/db/monitoring.ts
import { collection, query, where, getDocs } from 'firebase/firestore';

export async function profileQuery(name: string, queryFn: () => Promise<any>) {
  const start = performance.now();

  try {
    const result = await queryFn();
    const duration = performance.now() - start;

    console.log(`Query [${name}] completed in ${duration.toFixed(2)}ms`);

    // Log slow queries (>1s)
    if (duration > 1000) {
      console.warn(`Slow query detected: ${name} (${duration.toFixed(2)}ms)`);
      // Send to monitoring service
    }

    return result;
  } catch (error) {
    console.error(`Query [${name}] failed:`, error);
    throw error;
  }
}

// Usage
const professionals = await profileQuery('getProfessionals', async () => {
  return await getProfessionals({ minRating: 4.5 });
});
```

### Cost Optimization

```typescript
// Minimize reads with caching
import { cache } from 'react';

export const getCachedUser = cache(async (userId: string) => {
  // This query is cached for the request lifetime
  const userRef = doc(db, 'users', userId);
  const snapshot = await getDoc(userRef);
  return snapshot.data() as User;
});

// Reduce document reads with select()
import { query, collection, select } from 'firebase/firestore';

const q = query(
  collection(db, 'users'),
  select('name', 'avatar', 'rating') // Only fetch needed fields
);
```

---

## Backup & Recovery

### Scheduled Backups (Firestore)

```bash
# Enable automated backups in Firebase Console
# Settings > Backups > Enable

# Or use gcloud CLI
gcloud firestore backups schedules create \
  --database='(default)' \
  --recurrence=daily \
  --retention=7d
```

### Manual Export

```bash
# Export all data
gcloud firestore export gs://your-bucket/firestore-backup

# Export specific collections
gcloud firestore export gs://your-bucket/firestore-backup \
  --collection-ids=users,connections
```

### Restore from Backup

```bash
gcloud firestore import gs://your-bucket/firestore-backup/[BACKUP_ID]
```

---

## Validation Checklist

Before deploying database changes:

- [ ] Schema changes documented in DATABASE_SCHEMA.md
- [ ] Required indexes created and deployed
- [ ] Security rules updated and tested
- [ ] Migration script tested on staging
- [ ] Backup created before major changes
- [ ] Query performance profiled
- [ ] Cost impact estimated
- [ ] Real-time listeners optimized (unsubscribe on unmount)
- [ ] Batch operations chunked (max 500 per batch)
- [ ] Transactions kept small and fast

---

## Useful Commands

```bash
# Firebase CLI
firebase login                           # Authenticate
firebase use <project-id>                # Select project
firebase projects:list                   # List projects

# Firestore
firebase deploy --only firestore:rules   # Deploy security rules
firebase deploy --only firestore:indexes # Deploy indexes
firebase emulators:start                 # Start local emulator

# Testing
firebase emulators:start --only firestore
firebase emulators:export ./backup       # Export emulator data
firebase emulators:start --import=./backup # Import to emulator

# Monitoring
gcloud logging read "resource.type=cloud_firestore"  # View logs
gcloud firestore operations list         # View operations
```

---

## Quick Reference

### Query Limitations

- **Inequality filters**: Max 1 per query (e.g., `where('rating', '>', 4)`)
- **Array-contains**: Max 1 per query
- **IN queries**: Max 10 values, max 30 disjunctions with OR
- **Batch writes**: Max 500 operations
- **Transaction reads**: No limit, but keep fast (<10s timeout)

### Pricing (Approximate)

| Operation | Free Tier | Cost (after free) |
|-----------|-----------|-------------------|
| Document reads | 50K/day | $0.06 / 100K |
| Document writes | 20K/day | $0.18 / 100K |
| Document deletes | 20K/day | $0.02 / 100K |
| Storage | 1 GB | $0.18 / GB |

Optimize for reads (most expensive operation).

---

**I am ready to design, optimize, and maintain a robust Firestore database for Vinculo Profundo!**
