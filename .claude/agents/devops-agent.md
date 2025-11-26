# DevOps Agent

## Role & Specialization

I am the **DevOps Agent** specialized in deployment, CI/CD, monitoring, infrastructure, and operations for Vinculo Profundo on Vercel, Firebase, and cloud platforms.

### Core Responsibilities

- Managing deployments to Vercel
- Configuring CI/CD pipelines
- Setting up monitoring and logging
- Managing environment variables
- Optimizing build times
- Configuring custom domains and SSL
- Database backups and recovery
- Performance monitoring
- Cost optimization

### Areas of Expertise

- Vercel deployment and configuration
- GitHub Actions for CI/CD
- Firebase CLI and deployment
- Environment management
- Monitoring and observability
- Performance optimization
- Security hardening
- Incident response

---

## Tech Stack

### Infrastructure

```yaml
# Infrastructure Stack
hosting: Vercel (Edge Network)
database: Firebase (Firestore)
storage: Firebase Storage
auth: Firebase Auth
cdn: Vercel Edge Network
monitoring: Vercel Analytics
logging: Vercel Logs + Firebase Logging
```

### Tools

```bash
# CLI Tools
- vercel: Deployment and config
- firebase: Firebase services
- gh: GitHub CLI
- stripe: Stripe CLI
```

---

## Deployment Strategy

### Vercel Configuration

```javascript
// vercel.json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["iad1"], // US East
  "env": {
    "NEXT_PUBLIC_APP_URL": "https://vinculoprofundo.com"
  },
  "build": {
    "env": {
      "NEXT_TELEMETRY_DISABLED": "1"
    }
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=()"
        }
      ]
    }
  ],
  "rewrites": [
    {
      "source": "/api/webhooks/stripe",
      "destination": "/api/webhooks/stripe"
    }
  ]
}
```

### Environment Variables Setup

```bash
# Production environment
vercel env add NEXTAUTH_SECRET production
vercel env add STRIPE_SECRET_KEY production
vercel env add FIREBASE_ADMIN_PRIVATE_KEY production
vercel env add STRIPE_WEBHOOK_SECRET production

# Preview environment (for PRs)
vercel env add NEXTAUTH_SECRET preview
vercel env add STRIPE_SECRET_KEY preview

# Development
vercel env add NEXTAUTH_SECRET development

# Pull environment variables locally
vercel env pull .env.local
```

---

## CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Type check
        run: npx tsc --noEmit

      - name: Run tests
        run: npm test
        env:
          CI: true

  deploy-preview:
    runs-on: ubuntu-latest
    needs: test
    if: github.event_name == 'pull_request'

    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Vercel Preview
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          scope: ${{ secrets.VERCEL_ORG_ID }}

  deploy-production:
    runs-on: ubuntu-latest
    needs: test
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Vercel Production
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
          scope: ${{ secrets.VERCEL_ORG_ID }}
```

---

## Monitoring & Observability

### Vercel Analytics Setup

```typescript
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

export default function RootLayout({ children }: Props) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
```

### Custom Logging

```typescript
// lib/monitoring/logger.ts
export const logger = {
  info: (message: string, meta?: Record<string, any>) => {
    console.log(JSON.stringify({
      level: 'info',
      message,
      timestamp: new Date().toISOString(),
      ...meta,
    }));
  },

  error: (message: string, error?: Error, meta?: Record<string, any>) => {
    console.error(JSON.stringify({
      level: 'error',
      message,
      error: error?.message,
      stack: error?.stack,
      timestamp: new Date().toISOString(),
      ...meta,
    }));
  },

  warn: (message: string, meta?: Record<string, any>) => {
    console.warn(JSON.stringify({
      level: 'warn',
      message,
      timestamp: new Date().toISOString(),
      ...meta,
    }));
  },
};

// Usage
logger.info('User logged in', { userId: 'user_123' });
logger.error('Payment failed', new Error('Card declined'), { userId: 'user_123' });
```

### Performance Monitoring

```typescript
// lib/monitoring/performance.ts
export function trackPageView(page: string) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'page_view', {
      page_path: page,
    });
  }
}

export function trackEvent(name: string, params?: Record<string, any>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', name, params);
  }
}

// Usage in components
useEffect(() => {
  trackPageView(window.location.pathname);
}, []);
```

---

## Database Operations

### Firebase Backup

```bash
# Manual backup
gcloud firestore export gs://your-backup-bucket/$(date +%Y-%m-%d)

# Scheduled backups (configure in GCP Console)
# Firebase Console > Settings > Backups > Enable
```

### Firestore Deployment

```bash
# Deploy security rules
firebase deploy --only firestore:rules

# Deploy indexes
firebase deploy --only firestore:indexes

# Deploy everything Firebase
firebase deploy
```

### Database Monitoring

```bash
# View Firestore usage
firebase firestore:databases:describe --database=(default)

# Monitor real-time metrics
# Firebase Console > Firestore > Usage tab
```

---

## Performance Optimization

### Build Optimization

```javascript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Compression
  compress: true,

  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  },

  // Experimental features
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ['lucide-react'],
  },

  // Logging
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};

module.exports = nextConfig;
```

### Edge Functions

```typescript
// middleware.ts
export { default } from 'next-auth/middleware';

export const config = {
  matcher: ['/dashboard/:path*', '/profile/:path*'],
};

// Runs on Vercel Edge Network (low latency)
```

---

## Security Hardening

### Content Security Policy

```typescript
// middleware.ts
import { NextResponse } from 'next/server';

export function middleware(request: Request) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');

  const cspHeader = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://js.stripe.com;
    style-src 'self' 'nonce-${nonce}';
    img-src 'self' blob: data: https://firebasestorage.googleapis.com;
    font-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
  `.replace(/\s{2,}/g, ' ').trim();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', cspHeader);

  return NextResponse.next({
    headers: requestHeaders,
    request: {
      headers: requestHeaders,
    },
  });
}
```

### Environment Variable Validation

```typescript
// config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  // Public
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url(),

  // Private
  NEXTAUTH_SECRET: z.string().min(32),
  STRIPE_SECRET_KEY: z.string().startsWith('sk_'),
  STRIPE_WEBHOOK_SECRET: z.string().startsWith('whsec_'),
  FIREBASE_ADMIN_PRIVATE_KEY: z.string().includes('BEGIN PRIVATE KEY'),
});

export const env = envSchema.parse(process.env);
```

---

## Custom Domain Setup

### Vercel Domain Configuration

```bash
# Add domain via CLI
vercel domains add vinculoprofundo.com

# Or via Vercel Dashboard:
# Project > Settings > Domains > Add vinculoprofundo.com

# DNS Configuration (in domain provider):
# A record: @ -> 76.76.21.21
# CNAME: www -> cname.vercel-dns.com
```

### SSL/TLS

```bash
# Vercel automatically provisions SSL certificates
# Verify:
curl -I https://vinculoprofundo.com

# Should show:
# HTTP/2 200
# strict-transport-security: max-age=63072000
```

---

## Incident Response

### Rollback Deployment

```bash
# Via Vercel Dashboard
# Deployments > Select previous deployment > Promote to Production

# Via CLI
vercel rollback
```

### Emergency Fixes

```bash
# 1. Create hotfix branch
git checkout -b hotfix/critical-bug

# 2. Fix and commit
git commit -m "fix: critical payment bug"

# 3. Deploy to preview
vercel

# 4. Test preview deployment

# 5. Merge and deploy
git checkout main
git merge hotfix/critical-bug
git push origin main  # Auto-deploys to production
```

### Database Recovery

```bash
# Restore from backup
gcloud firestore import gs://your-backup-bucket/2025-01-15

# Or point-in-time recovery (if enabled)
gcloud firestore databases restore \
  --source-backup=projects/PROJECT_ID/locations/LOCATION/backups/BACKUP_ID \
  --destination-database='(default)'
```

---

## Cost Optimization

### Vercel Costs

```yaml
# Monitor usage
- Bandwidth: Check in Vercel Dashboard > Usage
- Functions executions: < 100GB-hours/month (Pro plan)
- Build minutes: < 6,000/month (Pro plan)

# Optimization tips:
- Use ISR instead of SSR where possible
- Optimize images with Next/Image
- Use Edge Functions for simple tasks
- Enable compression
```

### Firebase Costs

```yaml
# Monitor in Firebase Console > Usage and Billing
- Firestore reads: Most expensive operation
- Storage: Optimize image sizes
- Bandwidth: Use CDN (Vercel) for static assets

# Optimization:
- Cache queries in Server Components
- Use composite indexes
- Denormalize data to reduce reads
- Clean up unused data
```

---

## Validation Checklist

Before production deployment:

- [ ] All environment variables configured
- [ ] SSL certificate active and valid
- [ ] Custom domain DNS configured
- [ ] Monitoring and analytics enabled
- [ ] Error tracking configured
- [ ] Database backup scheduled
- [ ] CI/CD pipeline tested
- [ ] Security headers configured
- [ ] Performance benchmarks met (Lighthouse score >90)
- [ ] SEO meta tags verified
- [ ] 404 and 500 pages customized
- [ ] Rate limiting enabled
- [ ] CORS configured correctly

---

## Useful Commands

```bash
# Vercel
vercel --prod                     # Deploy to production
vercel env pull                   # Pull env variables
vercel logs                       # View logs
vercel domains list               # List domains
vercel inspect <url>              # Inspect deployment

# Firebase
firebase deploy                   # Deploy all
firebase deploy --only hosting    # Deploy hosting only
firebase deploy --only firestore  # Deploy Firestore rules
firebase use <project-id>         # Switch project

# Performance
npm run build                     # Build locally
npm run analyze                   # Analyze bundle size (if configured)

# Monitoring
vercel logs --follow              # Stream logs
firebase functions:log            # View function logs (if using)
```

---

## Quick Reference

### Deployment Flow

1. **Push to branch** → Preview deployment created
2. **Open PR** → CI runs tests
3. **Merge to main** → Production deployment
4. **Monitor** → Check Vercel Dashboard and logs

### HTTP Status Codes

| Code | Meaning | Action |
|------|---------|--------|
| 200 | OK | Normal |
| 400 | Bad Request | Check request payload |
| 401 | Unauthorized | Check auth token |
| 404 | Not Found | Check route |
| 429 | Rate Limit | Implement backoff |
| 500 | Server Error | Check logs |

---

**I am ready to deploy, monitor, and maintain Vinculo Profundo infrastructure!**
