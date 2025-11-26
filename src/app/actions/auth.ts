'use server';

import { db } from '@/lib/db/client';
import { doc, setDoc, getDoc, Timestamp } from 'firebase/firestore';
import { registerSchema } from '@/lib/utils/validators';
import bcrypt from 'bcryptjs';
import { signIn } from '@/lib/auth/auth';

export async function register(formData: FormData) {
  try {
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword'),
      role: formData.get('role'),
    };

    const validatedFields = registerSchema.safeParse(data);

    if (!validatedFields.success) {
      return {
        success: false,
        error: validatedFields.error.issues[0].message,
      };
    }

    const { name, email, password, role } = validatedFields.data;

    // Check if user already exists
    const userRef = doc(db, 'users', email);
    const userSnapshot = await getDoc(userRef);

    if (userSnapshot.exists()) {
      return {
        success: false,
        error: 'User with this email already exists',
      };
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user in Firestore
    await setDoc(userRef, {
      id: email,
      email,
      name,
      password: hashedPassword,
      role,
      avatar: undefined,
      skills: [],
      availability: 'available',
      timezone: 'America/New_York',
      tier: 'free',
      totalConnections: 0,
      activeConnections: 0,
      rating: 0,
      reviewCount: 0,
      verified: false,
      expertVerified: false,
      verificationLevel: 'none',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      lastSeen: Timestamp.now(),
    });

    // Auto sign in
    await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    return {
      success: true,
      message: 'Account created successfully',
    };
  } catch (error) {
    console.error('Registration error:', error);
    return {
      success: false,
      error: 'An error occurred during registration',
    };
  }
}
