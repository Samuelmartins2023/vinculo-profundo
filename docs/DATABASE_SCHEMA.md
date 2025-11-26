# Database Schema Documentation

Complete Firestore database schema for Vinculo Profundo, including collections, documents structure, relationships, and indexes.

## Table of Contents
- [Overview](#overview)
- [Collections](#collections)
  - [users](#users-collection)
  - [connections](#connections-collection)
  - [messages](#messages-collection)
  - [subscriptions](#subscriptions-collection)
  - [notifications](#notifications-collection)
  - [reviews](#reviews-collection)
- [Relationships](#relationships)
- [Indexes](#indexes)
- [Security Rules](#security-rules)
- [Data Migration](#data-migration)

---

## Overview

Vinculo Profundo uses **Firestore** as its primary database. Firestore is a NoSQL document database with:
- Real-time synchronization
- Offline support
- Automatic scaling
- Strong consistency

### Design Principles

1. **Denormalization**: Duplicate data for read performance
2. **Flat Structure**: Avoid deep nesting (max 2 levels)
3. **Indexed Fields**: Only index fields used in queries
4. **Timestamps**: All documents have `createdAt` and `updatedAt`
5. **Soft Deletes**: Use `deletedAt` instead of removing documents

---

## Collections

### users Collection

Stores user profiles for both professionals and companies.

**Path**: `/users/{userId}`

**Document Structure**:
```typescript
interface User {
  // Identity
  id: string;                    // Same as document ID
  email: string;                 // Unique, indexed
  name: string;
  avatar?: string;               // Firebase Storage URL
  role: 'professional' | 'company';

  // Professional-specific (null if company)
  bio?: string;
  title?: string;                // e.g., "Senior Full-Stack Engineer"
  skills: string[];              // e.g., ["React", "Node.js", "AWS"]
  experience: number;            // Years of experience
  hourlyRate?: number;           // USD per hour
  availability: 'available' | 'busy' | 'unavailable';
  timezone: string;              // IANA timezone, e.g., "America/New_York"
  linkedin?: string;
  github?: string;
  portfolio?: string;

  // Company-specific (null if professional)
  companyName?: string;
  companySize?: string;          // e.g., "50-200"
  industry?: string;

  // Subscription
  tier: 'free' | 'professional' | 'expert';
  stripeCustomerId?: string;
  subscriptionId?: string;

  // Verification
  verified: boolean;             // Email verified
  expertVerified: boolean;       // Manual verification by admin
  verificationLevel: 'none' | 'basic' | 'complete';

  // Stats (denormalized for performance)
  totalConnections: number;
  activeConnections: number;
  rating: number;                // Average rating (0-5)
  reviewCount: number;

  // Metadata
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastSeen: Timestamp;
  deletedAt?: Timestamp;         // Soft delete
}
```

**Example Document**:
```json
{
  "id": "user_abc123",
  "email": "john@example.com",
  "name": "John Doe",
  "avatar": "https://storage.googleapis.com/...",
  "role": "professional",
  "bio": "Senior engineer with 10+ years building scalable systems",
  "title": "Senior Full-Stack Engineer",
  "skills": ["React", "Node.js", "PostgreSQL", "AWS"],
  "experience": 12,
  "hourlyRate": 150,
  "availability": "available",
  "timezone": "America/Los_Angeles",
  "linkedin": "https://linkedin.com/in/johndoe",
  "github": "https://github.com/johndoe",
  "tier": "expert",
  "stripeCustomerId": "cus_xyz789",
  "verified": true,
  "expertVerified": true,
  "verificationLevel": "complete",
  "totalConnections": 15,
  "activeConnections": 3,
  "rating": 4.8,
  "reviewCount": 12,
  "createdAt": "2025-01-01T00:00:00Z",
  "updatedAt": "2025-01-15T12:00:00Z",
  "lastSeen": "2025-01-15T14:30:00Z"
}
```

**Indexes**:
- `email` (single field)
- `role + tier + createdAt` (composite)
- `skills + rating` (array-contains + composite)

---

### connections Collection

Represents relationships between two users (professional-to-company).

**Path**: `/connections/{connectionId}`

**Document Structure**:
```typescript
interface Connection {
  // Identity
  id: string;
  participants: [string, string];  // [professionalId, companyId]

  // Roles
  professionalId: string;
  companyId: string;

  // Status
  status: 'pending' | 'accepted' | 'active' | 'completed' | 'cancelled';

  // Details
  title: string;                   // e.g., "React Mentorship"
  description: string;
  scope?: string;                  // Detailed scope of work

  // Terms (if accepted)
  agreedRate?: number;             // USD per hour
  estimatedHours?: number;
  startDate?: Timestamp;
  endDate?: Timestamp;

  // Communication
  lastMessageAt?: Timestamp;
  unreadCount: {
    [userId: string]: number;      // Unread messages per user
  };

  // Metadata
  createdAt: Timestamp;
  updatedAt: Timestamp;
  acceptedAt?: Timestamp;
  completedAt?: Timestamp;
  cancelledAt?: Timestamp;
  deletedAt?: Timestamp;
}
```

**Example Document**:
```json
{
  "id": "conn_xyz123",
  "participants": ["user_abc123", "user_company456"],
  "professionalId": "user_abc123",
  "companyId": "user_company456",
  "status": "active",
  "title": "Full-Stack Development Mentorship",
  "description": "Weekly 1:1 sessions on React and Node.js best practices",
  "scope": "- Code reviews\n- Architecture discussions\n- Weekly pair programming",
  "agreedRate": 150,
  "estimatedHours": 10,
  "startDate": "2025-01-10T00:00:00Z",
  "endDate": "2025-02-10T00:00:00Z",
  "lastMessageAt": "2025-01-15T10:30:00Z",
  "unreadCount": {
    "user_abc123": 0,
    "user_company456": 2
  },
  "createdAt": "2025-01-05T00:00:00Z",
  "updatedAt": "2025-01-15T10:30:00Z",
  "acceptedAt": "2025-01-06T00:00:00Z"
}
```

**Indexes**:
- `participants` (array-contains)
- `professionalId + status` (composite)
- `companyId + status` (composite)

---

### messages Collection

Stores messages within connections.

**Path**: `/messages/{messageId}`

**Document Structure**:
```typescript
interface Message {
  // Identity
  id: string;
  connectionId: string;           // Reference to connection

  // Content
  senderId: string;
  text: string;
  attachments?: Array<{
    name: string;
    url: string;                  // Firebase Storage URL
    type: string;                 // MIME type
    size: number;                 // Bytes
  }>;

  // Status
  read: boolean;
  readAt?: Timestamp;

  // Metadata
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deletedAt?: Timestamp;
}
```

**Example Document**:
```json
{
  "id": "msg_abc123",
  "connectionId": "conn_xyz123",
  "senderId": "user_company456",
  "text": "Thanks for the session today! The architecture review was super helpful.",
  "attachments": [
    {
      "name": "diagram.png",
      "url": "https://storage.googleapis.com/...",
      "type": "image/png",
      "size": 245600
    }
  ],
  "read": false,
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2025-01-15T10:30:00Z"
}
```

**Indexes**:
- `connectionId + createdAt` (composite)
- `senderId + createdAt` (composite)

---

### subscriptions Collection

Tracks Stripe subscription details and history.

**Path**: `/subscriptions/{subscriptionId}`

**Document Structure**:
```typescript
interface Subscription {
  // Identity
  id: string;                     // Stripe subscription ID
  userId: string;

  // Stripe References
  stripeCustomerId: string;
  stripePriceId: string;
  stripeProductId: string;

  // Subscription Details
  tier: 'professional' | 'expert';
  status: 'active' | 'past_due' | 'canceled' | 'incomplete';

  // Billing
  currentPeriodStart: Timestamp;
  currentPeriodEnd: Timestamp;
  cancelAtPeriodEnd: boolean;

  // Pricing
  amount: number;                 // In cents
  currency: string;               // e.g., "usd"
  interval: 'month' | 'year';

  // Metadata
  createdAt: Timestamp;
  updatedAt: Timestamp;
  canceledAt?: Timestamp;
}
```

**Example Document**:
```json
{
  "id": "sub_stripe123",
  "userId": "user_abc123",
  "stripeCustomerId": "cus_xyz789",
  "stripePriceId": "price_expert_monthly",
  "stripeProductId": "prod_expert",
  "tier": "expert",
  "status": "active",
  "currentPeriodStart": "2025-01-01T00:00:00Z",
  "currentPeriodEnd": "2025-02-01T00:00:00Z",
  "cancelAtPeriodEnd": false,
  "amount": 9900,
  "currency": "usd",
  "interval": "month",
  "createdAt": "2025-01-01T00:00:00Z",
  "updatedAt": "2025-01-15T00:00:00Z"
}
```

**Indexes**:
- `userId + status` (composite)
- `status + currentPeriodEnd` (composite)

---

### notifications Collection

User notifications for activity updates.

**Path**: `/notifications/{notificationId}`

**Document Structure**:
```typescript
interface Notification {
  // Identity
  id: string;
  userId: string;                 // Recipient

  // Content
  type: 'connection_request' | 'message' | 'review' | 'subscription';
  title: string;
  message: string;
  link?: string;                  // Where to navigate on click

  // References
  relatedId?: string;             // ID of related entity (connection, message, etc.)

  // Status
  read: boolean;
  readAt?: Timestamp;

  // Metadata
  createdAt: Timestamp;
  deletedAt?: Timestamp;
}
```

**Example Document**:
```json
{
  "id": "notif_abc123",
  "userId": "user_abc123",
  "type": "connection_request",
  "title": "New Connection Request",
  "message": "TechCorp Inc. wants to connect with you for React consulting",
  "link": "/connections/conn_xyz123",
  "relatedId": "conn_xyz123",
  "read": false,
  "createdAt": "2025-01-15T09:00:00Z"
}
```

**Indexes**:
- `userId + read + createdAt` (composite)

---

### reviews Collection

Reviews left after connection completion.

**Path**: `/reviews/{reviewId}`

**Document Structure**:
```typescript
interface Review {
  // Identity
  id: string;
  connectionId: string;

  // Participants
  reviewerId: string;             // Who wrote the review
  revieweeId: string;             // Who is being reviewed

  // Content
  rating: number;                 // 1-5
  comment?: string;

  // Categories (optional detailed ratings)
  communication?: number;         // 1-5
  expertise?: number;             // 1-5
  professionalism?: number;       // 1-5

  // Status
  visible: boolean;               // Can be hidden by admin

  // Metadata
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deletedAt?: Timestamp;
}
```

**Example Document**:
```json
{
  "id": "review_abc123",
  "connectionId": "conn_xyz123",
  "reviewerId": "user_company456",
  "revieweeId": "user_abc123",
  "rating": 5,
  "comment": "Exceptional mentor. Clear explanations and practical advice.",
  "communication": 5,
  "expertise": 5,
  "professionalism": 5,
  "visible": true,
  "createdAt": "2025-01-15T00:00:00Z",
  "updatedAt": "2025-01-15T00:00:00Z"
}
```

**Indexes**:
- `revieweeId + rating + createdAt` (composite)
- `connectionId` (single field)

---

## Relationships

### Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ CONNECTION : creates
    USER ||--o{ MESSAGE : sends
    USER ||--o| SUBSCRIPTION : has
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ REVIEW : writes
    USER ||--o{ REVIEW : receives

    CONNECTION ||--o{ MESSAGE : contains
    CONNECTION ||--o| REVIEW : generates

    USER {
        string id PK
        string email UK
        string role
        string tier FK
    }

    CONNECTION {
        string id PK
        string professionalId FK
        string companyId FK
        string status
    }

    MESSAGE {
        string id PK
        string connectionId FK
        string senderId FK
    }

    SUBSCRIPTION {
        string id PK
        string userId FK
        string tier
        string status
    }

    NOTIFICATION {
        string id PK
        string userId FK
        string relatedId FK
    }

    REVIEW {
        string id PK
        string connectionId FK
        string reviewerId FK
        string revieweeId FK
    }
```

### Query Patterns

#### Get user's connections
```typescript
const q = query(
  collection(db, 'connections'),
  where('participants', 'array-contains', userId),
  where('status', '==', 'active'),
  orderBy('updatedAt', 'desc')
);
```

#### Get messages for a connection
```typescript
const q = query(
  collection(db, 'messages'),
  where('connectionId', '==', connectionId),
  orderBy('createdAt', 'asc'),
  limit(50)
);
```

#### Get user's reviews
```typescript
const q = query(
  collection(db, 'reviews'),
  where('revieweeId', '==', userId),
  where('visible', '==', true),
  orderBy('createdAt', 'desc')
);
```

#### Search professionals by skill
```typescript
const q = query(
  collection(db, 'users'),
  where('role', '==', 'professional'),
  where('skills', 'array-contains', 'React'),
  orderBy('rating', 'desc'),
  limit(20)
);
```

---

## Indexes

Create these composite indexes in Firebase Console or via `firestore.indexes.json`.

### firestore.indexes.json

```json
{
  "indexes": [
    {
      "collectionGroup": "users",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "role", "order": "ASCENDING" },
        { "fieldPath": "tier", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "users",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "skills", "arrayConfig": "CONTAINS" },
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
    },
    {
      "collectionGroup": "notifications",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "read", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "reviews",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "revieweeId", "order": "ASCENDING" },
        { "fieldPath": "visible", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    }
  ]
}
```

Deploy indexes:
```bash
firebase deploy --only firestore:indexes
```

---

## Security Rules

Complete Firestore security rules covering all collections.

### firestore.rules

```javascript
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

    function hasValidTier() {
      return request.resource.data.tier in ['free', 'professional', 'expert'];
    }

    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated();

      allow create: if isAuthenticated() &&
                       isOwner(userId) &&
                       hasValidTier();

      allow update: if isAuthenticated() && isOwner(userId);

      allow delete: if false; // Soft delete only
    }

    // Connections collection
    match /connections/{connectionId} {
      allow read: if isAuthenticated() &&
                     isParticipant(resource.data.participants);

      allow create: if isAuthenticated();

      allow update: if isAuthenticated() &&
                       isParticipant(resource.data.participants);

      allow delete: if false; // Soft delete only
    }

    // Messages collection
    match /messages/{messageId} {
      allow read: if isAuthenticated();
      // TODO: Add connection-based access control

      allow create: if isAuthenticated() &&
                       isOwner(request.resource.data.senderId);

      allow update: if isAuthenticated() &&
                       isOwner(resource.data.senderId);

      allow delete: if false; // Soft delete only
    }

    // Subscriptions collection
    match /subscriptions/{subscriptionId} {
      allow read: if isAuthenticated() &&
                     isOwner(resource.data.userId);

      allow create, update: if false; // Only via Stripe webhooks (admin)

      allow delete: if false;
    }

    // Notifications collection
    match /notifications/{notificationId} {
      allow read: if isAuthenticated() &&
                     isOwner(resource.data.userId);

      allow update: if isAuthenticated() &&
                       isOwner(resource.data.userId);

      allow create, delete: if false; // Server-side only
    }

    // Reviews collection
    match /reviews/{reviewId} {
      allow read: if isAuthenticated() &&
                     resource.data.visible == true;

      allow create: if isAuthenticated() &&
                       isOwner(request.resource.data.reviewerId);

      allow update, delete: if false; // Immutable after creation
    }
  }
}
```

---

## Data Migration

### Adding New Fields

When adding fields to existing documents:

```typescript
// scripts/migrate-add-field.ts
import { getFirestore } from 'firebase-admin/firestore';

const db = getFirestore();

async function addVerificationLevel() {
  const users = await db.collection('users').get();

  const batch = db.batch();

  users.forEach(doc => {
    const data = doc.data();

    // Determine verification level based on existing data
    let level = 'none';
    if (data.verified) level = 'basic';
    if (data.expertVerified) level = 'complete';

    batch.update(doc.ref, { verificationLevel: level });
  });

  await batch.commit();
  console.log(`Updated ${users.size} users`);
}

addVerificationLevel();
```

### Backfilling Denormalized Data

```typescript
// scripts/backfill-stats.ts
async function backfillUserStats() {
  const users = await db.collection('users').get();

  for (const userDoc of users.docs) {
    const userId = userDoc.id;

    // Count connections
    const connections = await db.collection('connections')
      .where('participants', 'array-contains', userId)
      .get();

    // Count reviews and calculate average rating
    const reviews = await db.collection('reviews')
      .where('revieweeId', '==', userId)
      .get();

    const ratings = reviews.docs.map(d => d.data().rating);
    const avgRating = ratings.length > 0
      ? ratings.reduce((a, b) => a + b) / ratings.length
      : 0;

    // Update user document
    await userDoc.ref.update({
      totalConnections: connections.size,
      reviewCount: reviews.size,
      rating: Math.round(avgRating * 10) / 10,
    });
  }
}
```

---

## Best Practices

1. **Always use transactions** for operations that modify multiple documents
2. **Batch writes** when possible (max 500 operations per batch)
3. **Use `FieldValue.serverTimestamp()`** for consistent timestamps
4. **Denormalize carefully**: Only duplicate frequently accessed data
5. **Soft delete**: Use `deletedAt` field instead of deleting documents
6. **Validate data**: Use Zod schemas before writing to Firestore
7. **Handle offline**: Use Firestore's offline persistence
8. **Monitor costs**: Review usage in Firebase Console regularly

---

**Last Updated**: 2025-01-15
