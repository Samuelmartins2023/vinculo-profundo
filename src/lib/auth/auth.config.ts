import { NextAuthConfig } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { db } from '@/lib/db/client';
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { loginSchema } from '@/lib/utils/validators';
import bcrypt from 'bcryptjs';

export const authConfig: NextAuthConfig = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          // Validate credentials
          const validatedFields = loginSchema.safeParse(credentials);

          if (!validatedFields.success) {
            return null;
          }

          const { email, password } = validatedFields.data;

          // Find user in Firestore
          const usersRef = doc(db, 'users', email);
          const userSnapshot = await getDoc(usersRef);

          if (!userSnapshot.exists()) {
            return null;
          }

          const user = userSnapshot.data();

          // Verify password
          const passwordMatch = await bcrypt.compare(password, user.password);

          if (!passwordMatch) {
            return null;
          }

          // Return user object
          return {
            id: userSnapshot.id,
            email: user.email,
            name: user.name,
            image: user.avatar,
            role: user.role,
          };
        } catch (error) {
          console.error('Authorization error:', error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        try {
          // Check if user exists
          const userRef = doc(db, 'users', user.email!);
          const userSnapshot = await getDoc(userRef);

          if (!userSnapshot.exists()) {
            // Create new user from Google OAuth
            await setDoc(userRef, {
              id: user.email,
              email: user.email,
              name: user.name,
              avatar: user.image,
              role: 'professional', // Default role
              skills: [],
              availability: 'available',
              timezone: 'America/New_York',
              tier: 'free',
              totalConnections: 0,
              activeConnections: 0,
              rating: 0,
              reviewCount: 0,
              verified: true, // Google OAuth users are verified
              expertVerified: false,
              verificationLevel: 'basic',
              createdAt: Timestamp.now(),
              updatedAt: Timestamp.now(),
              lastSeen: Timestamp.now(),
            });
          } else {
            // Update last seen
            await setDoc(
              userRef,
              {
                lastSeen: Timestamp.now(),
              },
              { merge: true }
            );
          }

          return true;
        } catch (error) {
          console.error('Sign in error:', error);
          return false;
        }
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.email!;
        token.role = user.role;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }

      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
};
