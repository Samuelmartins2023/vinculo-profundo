import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

let app: App;
let firestore: Firestore;

/**
 * Initialize Firebase Admin SDK
 * Safe to call multiple times (singleton pattern)
 */
export function initializeFirebaseAdmin(): Firestore {
  if (!firestore) {
    if (getApps().length === 0) {
      // Initialize Firebase Admin
      app = initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
          clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
    } else {
      app = getApps()[0];
    }

    firestore = getFirestore(app);
  }

  return firestore;
}

/**
 * Get Firestore instance
 */
export function getDb(): Firestore {
  if (!firestore) {
    return initializeFirebaseAdmin();
  }
  return firestore;
}

/**
 * Helper to handle Firestore errors
 */
export function handleFirestoreError(error: unknown, context: string): never {
  console.error(`Firestore error in ${context}:`, error);

  if (error instanceof Error) {
    throw new Error(`${context}: ${error.message}`);
  }

  throw new Error(`${context}: Unknown error occurred`);
}

/**
 * Helper to validate required environment variables
 */
export function validateFirebaseConfig(): void {
  const required = [
    'FIREBASE_ADMIN_PROJECT_ID',
    'FIREBASE_ADMIN_CLIENT_EMAIL',
    'FIREBASE_ADMIN_PRIVATE_KEY',
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required Firebase Admin environment variables: ${missing.join(', ')}`
    );
  }
}

// Validate config on import
if (typeof window === 'undefined') {
  // Only run on server-side
  try {
    validateFirebaseConfig();
  } catch (error) {
    console.warn('Firebase Admin config validation failed:', error);
  }
}
