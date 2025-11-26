# Setup Guide

Complete guide to set up the Vinculo Profundo project locally and deploy to production.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Initial Setup](#initial-setup)
- [Environment Variables](#environment-variables)
- [Firebase Configuration](#firebase-configuration)
- [Stripe Configuration](#stripe-configuration)
- [Database Setup](#database-setup)
- [Running the Project](#running-the-project)
- [Common Commands](#common-commands)
- [Troubleshooting](#troubleshooting)
- [Deployment](#deployment)

---

## Prerequisites

Before starting, ensure you have:

- **Node.js**: v18.17.0 or higher
- **npm**: v9.0.0 or higher (or pnpm/yarn)
- **Git**: For version control
- **Google Account**: For Firebase and OAuth
- **Stripe Account**: For payment processing
- **Vercel Account** (optional): For deployment

Check versions:
```bash
node --version  # Should be >= 18.17.0
npm --version   # Should be >= 9.0.0
```

---

## Initial Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd vinculo-profundo
```

### 2. Install Dependencies

```bash
npm install
```

This will install:
- Next.js 14.2.0
- React 18
- TypeScript
- Tailwind CSS
- NextAuth.js
- Firebase SDK
- Stripe SDK
- All development dependencies

### 3. Verify Installation

```bash
npm run build
```

If successful, you should see:
```
 Compiled successfully
 Linting and checking validity of types
 Collecting page data
 Generating static pages
```

---

## Environment Variables

### 1. Create `.env.local` File

Copy the example file:
```bash
cp .env.example .env.local
```

### 2. Fill Required Variables

Open `.env.local` and complete all variables. See sections below for how to obtain each value.

```env
# Database (Firebase Firestore URL - optional, auto-configured)
DATABASE_URL=

# NextAuth.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<generate-random-32-char-string>

# Google OAuth
GOOGLE_CLIENT_ID=<from-google-cloud-console>
GOOGLE_CLIENT_SECRET=<from-google-cloud-console>

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=<from-firebase-console>
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=<your-project>.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=<your-project-id>
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=<your-project>.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=<from-firebase-console>
NEXT_PUBLIC_FIREBASE_APP_ID=<from-firebase-console>

# Firebase Admin (Server-side)
FIREBASE_ADMIN_PROJECT_ID=<your-project-id>
FIREBASE_ADMIN_CLIENT_EMAIL=<from-service-account-json>
FIREBASE_ADMIN_PRIVATE_KEY=<from-service-account-json>

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=<from-stripe-dashboard>
STRIPE_SECRET_KEY=<from-stripe-dashboard>
STRIPE_WEBHOOK_SECRET=<after-configuring-webhooks>

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Generate NEXTAUTH_SECRET

```bash
# Option 1: OpenSSL
openssl rand -base64 32

# Option 2: Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Copy the output to `NEXTAUTH_SECRET` in `.env.local`.

---

## Firebase Configuration

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: `vinculo-profundo` (or your preference)
4. Disable Google Analytics (optional for development)
5. Click "Create Project"

### 2. Enable Authentication

1. In Firebase Console, go to **Build > Authentication**
2. Click "Get Started"
3. Enable **Google** as sign-in provider
   - Add your email as authorized domain
   - For local development: `localhost`
4. Save configuration

### 3. Create Firestore Database

1. Go to **Build > Firestore Database**
2. Click "Create Database"
3. Choose **Production Mode** (we'll configure rules later)
4. Select region: `us-central1` (or closest to your users)
5. Click "Enable"

### 4. Get Firebase Config

1. Go to **Project Settings** (gear icon)
2. Scroll to "Your apps"
3. Click **Web** icon (</>)
4. Register app name: `vinculo-profundo-web`
5. Copy the config object:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "vinculo-profundo.firebaseapp.com",
  projectId: "vinculo-profundo",
  storageBucket: "vinculo-profundo.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

6. Copy each value to your `.env.local` file with `NEXT_PUBLIC_FIREBASE_` prefix

### 5. Generate Service Account Key (Admin SDK)

1. Go to **Project Settings > Service Accounts**
2. Click "Generate New Private Key"
3. Click "Generate Key" (downloads JSON file)
4. Open the JSON file and copy:
   - `project_id` ’ `FIREBASE_ADMIN_PROJECT_ID`
   - `client_email` ’ `FIREBASE_ADMIN_CLIENT_EMAIL`
   - `private_key` ’ `FIREBASE_ADMIN_PRIVATE_KEY`

**Important**: The private key has newlines (`\n`). In `.env.local`, keep them as literal `\n`:
```env
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIB...your-key-here...\n-----END PRIVATE KEY-----\n"
```

### 6. Configure Firestore Security Rules

In Firebase Console > Firestore > Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function
    function isAuthenticated() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return request.auth.uid == userId;
    }

    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow write: if isOwner(userId);
    }

    // Connections collection
    match /connections/{connectionId} {
      allow read: if isAuthenticated() &&
        request.auth.uid in resource.data.participants;
      allow create: if isAuthenticated();
      allow update, delete: if isAuthenticated() &&
        request.auth.uid in resource.data.participants;
    }

    // Messages collection
    match /messages/{messageId} {
      allow read: if isAuthenticated() &&
        request.auth.uid in resource.data.participants;
      allow create: if isAuthenticated();
    }
  }
}
```

Click "Publish" to apply rules.

---

## Stripe Configuration

### 1. Create Stripe Account

1. Sign up at [stripe.com](https://stripe.com)
2. Complete business verification (can skip for testing)
3. Enable **Test Mode** (toggle in top-right)

### 2. Get API Keys

1. Go to [Dashboard > Developers > API Keys](https://dashboard.stripe.com/test/apikeys)
2. Copy:
   - **Publishable key** ’ `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - **Secret key** ’ `STRIPE_SECRET_KEY`

### 3. Create Products

Run this script or create manually in Stripe Dashboard:

```typescript
// scripts/create-stripe-products.ts
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

async function createProducts() {
  // Professional Tier
  const professional = await stripe.products.create({
    name: 'Professional',
    description: 'For active professionals',
  });

  await stripe.prices.create({
    product: professional.id,
    unit_amount: 2900, // $29.00
    currency: 'usd',
    recurring: { interval: 'month' },
  });

  // Expert Tier
  const expert = await stripe.products.create({
    name: 'Expert',
    description: 'For verified experts',
  });

  await stripe.prices.create({
    product: expert.id,
    unit_amount: 9900, // $99.00
    currency: 'usd',
    recurring: { interval: 'month' },
  });

  console.log('Products created successfully!');
}

createProducts();
```

Run:
```bash
npx tsx scripts/create-stripe-products.ts
```

### 4. Configure Webhooks (Local Development)

Install Stripe CLI:
```bash
# macOS
brew install stripe/stripe-cli/stripe

# Windows (PowerShell)
scoop install stripe

# Linux
# Download from https://github.com/stripe/stripe-cli/releases
```

Login to Stripe:
```bash
stripe login
```

Forward webhooks to local server:
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

This will output a webhook signing secret:
```
> Ready! Your webhook signing secret is whsec_xxxxxxxxxxxxx
```

Copy this to `STRIPE_WEBHOOK_SECRET` in `.env.local`.

Keep this terminal running while developing.

### 5. Configure Webhooks (Production)

1. Go to [Dashboard > Developers > Webhooks](https://dashboard.stripe.com/test/webhooks)
2. Click "Add Endpoint"
3. Enter URL: `https://your-domain.com/api/webhooks/stripe`
4. Select events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. Click "Add Endpoint"
6. Copy **Signing Secret** to production `.env`

---

## Database Setup

### 1. Initialize Firestore Collections

Option A: Manual (Firebase Console)

1. Go to Firestore Database
2. Create collections: `users`, `connections`, `messages`
3. Add a test document to each

Option B: Seed Script (Recommended)

```typescript
// scripts/seed-db.ts
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

initializeApp();
const db = getFirestore();

async function seed() {
  // Create sample user
  await db.collection('users').doc('test-user-1').set({
    email: 'john@example.com',
    name: 'John Doe',
    role: 'professional',
    tier: 'free',
    createdAt: new Date(),
  });

  console.log('Database seeded!');
}

seed();
```

Run:
```bash
npx tsx scripts/seed-db.ts
```

### 2. Create Firestore Indexes

Some queries require composite indexes. Create `firestore.indexes.json`:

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
    }
  ]
}
```

Deploy indexes:
```bash
firebase deploy --only firestore:indexes
```

---

## Running the Project

### Development Mode

```bash
npm run dev
```

Server starts at `http://localhost:3000`

Features in dev mode:
- Hot reload
- Detailed error messages
- React DevTools support
- Automatic TypeScript checking

### Production Build

```bash
npm run build
npm start
```

This simulates production environment locally.

---

## Common Commands

### Development
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint errors
```

### Type Checking
```bash
npx tsc --noEmit     # Check TypeScript errors
```

### Database
```bash
npx tsx scripts/seed-db.ts        # Seed database
firebase deploy --only firestore  # Deploy rules
```

### Stripe
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
stripe products list
stripe prices list
```

### Firebase
```bash
firebase login
firebase projects:list
firebase use <project-id>
```

---

## Troubleshooting

### Error: "Module not found"

**Solution**: Delete `node_modules` and reinstall
```bash
rm -rf node_modules
npm install
```

### Error: "Invalid next.config.js"

**Cause**: Syntax error in config file

**Solution**: Check `next.config.js` for valid JavaScript syntax

### Error: "Firebase: Error (auth/configuration-not-found)"

**Cause**: Missing or incorrect Firebase config

**Solution**:
1. Verify all `NEXT_PUBLIC_FIREBASE_*` variables in `.env.local`
2. Check Firebase Console > Project Settings > Your apps

### Error: "Stripe: No API key provided"

**Cause**: Missing Stripe keys

**Solution**: Add `STRIPE_SECRET_KEY` to `.env.local`

### Webhook events not received locally

**Cause**: Stripe CLI not running

**Solution**:
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Keep this terminal open.

### Error: "Firestore: Missing or insufficient permissions"

**Cause**: Firestore security rules too restrictive

**Solution**: Check rules in Firebase Console > Firestore > Rules

### Build fails with TypeScript errors

**Cause**: Type errors in code

**Solution**:
```bash
npx tsc --noEmit
```

Fix all errors before building.

### Port 3000 already in use

**Solution**:
```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
PORT=3001 npm run dev
```

### Environment variables not loading

**Cause**: `.env.local` not in root directory

**Solution**:
1. Ensure `.env.local` is at project root
2. Restart dev server after changes
3. Variables with `NEXT_PUBLIC_` prefix are exposed to browser

---

## Deployment

### Deploy to Vercel (Recommended)

#### 1. Install Vercel CLI
```bash
npm install -g vercel
```

#### 2. Login
```bash
vercel login
```

#### 3. Link Project
```bash
vercel link
```

#### 4. Add Environment Variables

In Vercel Dashboard:
1. Go to Project > Settings > Environment Variables
2. Add all variables from `.env.local`
3. Select environments: Production, Preview, Development

Or via CLI:
```bash
vercel env add NEXTAUTH_SECRET
vercel env add STRIPE_SECRET_KEY
# ... repeat for all secrets
```

#### 5. Deploy
```bash
# Preview deployment
vercel

# Production deployment
vercel --prod
```

#### 6. Configure Custom Domain (Optional)

1. Vercel Dashboard > Domains
2. Add your domain
3. Update DNS records as instructed
4. Update `NEXTAUTH_URL` to your domain

### Deploy to Other Platforms

The app can run on any platform supporting Node.js 18+:
- Railway
- Render
- Fly.io
- AWS Amplify
- Google Cloud Run

General steps:
1. Build command: `npm run build`
2. Start command: `npm start`
3. Node version: 18.17 or higher
4. Set all environment variables

---

## Post-Deployment Checklist

- [ ] Update `NEXTAUTH_URL` to production domain
- [ ] Update `NEXT_PUBLIC_APP_URL` to production domain
- [ ] Configure Stripe webhook endpoint with production URL
- [ ] Update Firebase authorized domains (Console > Authentication > Settings)
- [ ] Enable production mode in Stripe Dashboard
- [ ] Test complete user flow: signup -> subscription -> features
- [ ] Set up monitoring (Vercel Analytics, Sentry)
- [ ] Configure custom domain and SSL
- [ ] Test all OAuth providers
- [ ] Verify Firestore security rules are production-ready

---

## Next Steps

After setup is complete:

1. Read [ARCHITECTURE.md](./ARCHITECTURE.md) to understand the codebase
2. Review [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for data structure
3. Check `.claude/context.md` for project vision and context
4. Start building features from the roadmap

---

## Getting Help

- **Documentation**: Check other docs in `/docs` folder
- **Issues**: Create issue on GitHub repository
- **Community**: Join our Discord (link TBD)
- **Email**: support@vinculoprofundo.com (production)

---

**Last Updated**: 2025-01-15
