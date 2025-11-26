import { Timestamp } from 'firebase-admin/firestore';

// ============================================
// USER SCHEMA
// ============================================

export type UserRole = 'professional' | 'company';
export type UserTier = 'free' | 'professional' | 'expert';
export type AvailabilityStatus = 'available' | 'busy' | 'unavailable';
export type VerificationLevel = 'none' | 'basic' | 'complete';

export interface User {
  // Identity
  id: string;
  email: string;
  name: string;
  avatar?: string;
  password?: string; // Only for credentials auth
  role: UserRole;

  // Professional fields
  bio?: string;
  title?: string;
  skills: string[];
  experience?: number;
  hourlyRate?: number;
  availability: AvailabilityStatus;
  timezone: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;

  // Company fields
  companyName?: string;
  companySize?: string;
  industry?: string;

  // Subscription
  tier: UserTier;
  stripeCustomerId?: string;
  subscriptionId?: string;

  // Verification
  verified: boolean;
  expertVerified: boolean;
  verificationLevel: VerificationLevel;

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

// ============================================
// CONNECTION SCHEMA
// ============================================

export type ConnectionStatus = 'pending' | 'accepted' | 'active' | 'completed' | 'cancelled';

export interface Connection {
  // Identity
  id: string;
  participants: [string, string]; // [professionalId, companyId]

  // Roles
  professionalId: string;
  companyId: string;

  // Status
  status: ConnectionStatus;

  // Details
  title: string;
  description: string;
  scope?: string;

  // Terms
  agreedRate?: number;
  estimatedHours?: number;
  startDate?: Timestamp;
  endDate?: Timestamp;

  // Communication
  lastMessageAt?: Timestamp;
  unreadCount: {
    [userId: string]: number;
  };

  // Metadata
  createdAt: Timestamp;
  updatedAt: Timestamp;
  acceptedAt?: Timestamp;
  completedAt?: Timestamp;
  cancelledAt?: Timestamp;
  deletedAt?: Timestamp;
}

// ============================================
// MESSAGE SCHEMA
// ============================================

export interface MessageAttachment {
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface Message {
  // Identity
  id: string;
  connectionId: string;

  // Content
  senderId: string;
  text: string;
  attachments?: MessageAttachment[];

  // Status
  read: boolean;
  readAt?: Timestamp;

  // Metadata
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deletedAt?: Timestamp;
}

// ============================================
// SUBSCRIPTION SCHEMA
// ============================================

export type SubscriptionStatus = 'active' | 'past_due' | 'canceled' | 'incomplete';
export type BillingInterval = 'day' | 'week' | 'month' | 'year';

export interface Subscription {
  // Identity
  id: string; // Stripe subscription ID
  userId: string;

  // Stripe References
  stripeCustomerId: string;
  stripePriceId: string;
  stripeProductId: string;

  // Subscription Details
  tier: 'professional' | 'expert';
  status: SubscriptionStatus;

  // Billing
  currentPeriodStart: Timestamp;
  currentPeriodEnd: Timestamp;
  cancelAtPeriodEnd: boolean;

  // Pricing
  amount: number; // In cents
  currency: string;
  interval: BillingInterval;

  // Metadata
  createdAt: Timestamp;
  updatedAt: Timestamp;
  canceledAt?: Timestamp;
}

// ============================================
// NOTIFICATION SCHEMA
// ============================================

export type NotificationType = 'connection_request' | 'message' | 'review' | 'subscription';

export interface Notification {
  // Identity
  id: string;
  userId: string;

  // Content
  type: NotificationType;
  title: string;
  message: string;
  link?: string;

  // References
  relatedId?: string;

  // Status
  read: boolean;
  readAt?: Timestamp;

  // Metadata
  createdAt: Timestamp;
  deletedAt?: Timestamp;
}

// ============================================
// REVIEW SCHEMA
// ============================================

export interface Review {
  // Identity
  id: string;
  connectionId: string;

  // Participants
  reviewerId: string;
  revieweeId: string;

  // Content
  rating: number; // 1-5
  comment?: string;

  // Categories
  communication?: number;
  expertise?: number;
  professionalism?: number;

  // Status
  visible: boolean;

  // Metadata
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deletedAt?: Timestamp;
}

// ============================================
// QUESTIONS SCHEMA (New for daily reflections)
// ============================================

export type QuestionCategory = 'reflection' | 'growth' | 'gratitude' | 'goals' | 'mindfulness';
export type QuestionDifficulty = 'easy' | 'medium' | 'deep';

export interface Question {
  // Identity
  id: string;

  // Content
  text: string;
  category: QuestionCategory;
  difficulty: QuestionDifficulty;

  // Metadata
  tags: string[];
  active: boolean;

  // Usage stats
  timesShown: number;
  averageResponseLength: number;

  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ============================================
// RESPONSES SCHEMA (User answers to questions)
// ============================================

export interface Response {
  // Identity
  id: string;
  userId: string;
  questionId: string;

  // Content
  answer: string;
  mood?: 'great' | 'good' | 'okay' | 'bad' | 'terrible';

  // Metadata
  wordCount: number;
  characterCount: number;
  timeSpentSeconds: number;

  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deletedAt?: Timestamp;
}

// ============================================
// HELPER TYPES
// ============================================

export type CollectionName =
  | 'users'
  | 'connections'
  | 'messages'
  | 'subscriptions'
  | 'notifications'
  | 'reviews'
  | 'questions'
  | 'responses';

export type DocumentData =
  | User
  | Connection
  | Message
  | Subscription
  | Notification
  | Review
  | Question
  | Response;
