'use server';

import { auth } from '@/lib/auth/auth';
import { saveResponse, type SaveResponseData } from '@/lib/db/queries';
import { revalidatePath } from 'next/cache';

export async function submitResponse(data: SaveResponseData) {
  try {
    // Verify user is authenticated
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    // Verify the userId matches the session
    if (data.userId !== session.user.id) {
      return { success: false, error: 'Unauthorized' };
    }

    // Save the response
    const responseId = await saveResponse(data);

    // Revalidate dashboard to show updated data
    revalidatePath('/dashboard');

    return { success: true, responseId };
  } catch (error) {
    console.error('Error submitting response:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save response',
    };
  }
}
