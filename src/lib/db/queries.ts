import { getDb } from './firebase';
import { Timestamp } from 'firebase-admin/firestore';
import type { User, Question, Response, UserTier } from './schema';

// ============================================
// DAILY QUESTIONS
// ============================================

/**
 * Get a daily question for the user
 * Returns a question the user hasn't answered recently
 * Prioritizes questions by category rotation and difficulty
 */
export async function getDailyQuestion(userId: string): Promise<Question | null> {
  try {
    const db = getDb();

    // Get user's recent responses (last 30 days)
    const thirtyDaysAgo = Timestamp.fromDate(
      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    );

    const recentResponsesSnapshot = await db
      .collection('responses')
      .where('userId', '==', userId)
      .where('createdAt', '>=', thirtyDaysAgo)
      .get();

    const answeredQuestionIds = new Set(
      recentResponsesSnapshot.docs.map(doc => doc.data().questionId)
    );

    // Get all active questions
    const questionsSnapshot = await db
      .collection('questions')
      .where('active', '==', true)
      .orderBy('timesShown', 'asc')
      .limit(20)
      .get();

    // Filter out recently answered questions
    const availableQuestions = questionsSnapshot.docs
      .filter(doc => !answeredQuestionIds.has(doc.id))
      .map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Question));

    if (availableQuestions.length === 0) {
      return null;
    }

    // Return first available question (already sorted by timesShown)
    return availableQuestions[0];
  } catch (error) {
    console.error('Error getting daily question:', error);
    throw new Error('Failed to get daily question');
  }
}

// ============================================
// USER RESPONSES
// ============================================

/**
 * Get all responses from a user
 * Returns responses ordered by creation date (newest first)
 */
export async function getUserResponses(
  userId: string,
  limitCount: number = 50
): Promise<Array<Response & { question?: Question }>> {
  try {
    const db = getDb();

    const responsesSnapshot = await db
      .collection('responses')
      .where('userId', '==', userId)
      .where('deletedAt', '==', null)
      .orderBy('createdAt', 'desc')
      .limit(limitCount)
      .get();

    // Fetch related questions
    const responses = await Promise.all(
      responsesSnapshot.docs.map(async (responseDoc) => {
        const responseData = {
          id: responseDoc.id,
          ...responseDoc.data()
        } as Response;

        // Get the related question
        try {
          const questionDoc = await db.collection('questions').doc(responseData.questionId).get();

          if (questionDoc.exists) {
            return {
              ...responseData,
              question: {
                id: questionDoc.id,
                ...questionDoc.data()
              } as Question
            };
          }
        } catch (error) {
          console.error(`Error fetching question ${responseData.questionId}:`, error);
        }

        return responseData;
      })
    );

    return responses;
  } catch (error) {
    console.error('Error getting user responses:', error);
    throw new Error('Failed to get user responses');
  }
}

// ============================================
// USER TIER CHECKS
// ============================================

/**
 * Check if user has premium access (professional or expert tier)
 */
export async function isPremiumUser(userId: string): Promise<boolean> {
  try {
    const db = getDb();

    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      throw new Error('User not found');
    }

    const userData = userDoc.data() as User;

    // Premium tiers are 'professional' and 'expert'
    return userData.tier === 'professional' || userData.tier === 'expert';
  } catch (error) {
    console.error('Error checking premium status:', error);
    throw new Error('Failed to check premium status');
  }
}

/**
 * Get user tier information
 */
export async function getUserTier(userId: string): Promise<UserTier> {
  try {
    const db = getDb();

    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      throw new Error('User not found');
    }

    const userData = userDoc.data() as User;
    return userData.tier;
  } catch (error) {
    console.error('Error getting user tier:', error);
    throw new Error('Failed to get user tier');
  }
}

// ============================================
// SAVE RESPONSE
// ============================================

export interface SaveResponseData {
  userId: string;
  questionId: string;
  answer: string;
  mood?: 'great' | 'good' | 'okay' | 'bad' | 'terrible';
  timeSpentSeconds: number;
}

/**
 * Save a user's response to a question
 * Also updates question statistics
 */
export async function saveResponse(data: SaveResponseData): Promise<string> {
  try {
    const db = getDb();

    const { userId, questionId, answer, mood, timeSpentSeconds } = data;

    // Validate required fields
    if (!userId || !questionId || !answer) {
      throw new Error('Missing required fields: userId, questionId, answer');
    }

    // Calculate word count and character count
    const wordCount = answer.trim().split(/\s+/).length;
    const characterCount = answer.length;

    // Create response document
    const responseData: Omit<Response, 'id'> = {
      userId,
      questionId,
      answer,
      mood,
      wordCount,
      characterCount,
      timeSpentSeconds,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    // Save response
    const responseRef = await db.collection('responses').add(responseData);

    // Update question statistics
    try {
      const questionDoc = await db.collection('questions').doc(questionId).get();

      if (questionDoc.exists) {
        const questionData = questionDoc.data() as Question;

        // Calculate new average response length
        const totalResponses = questionData.timesShown + 1;
        const newAverageLength =
          (questionData.averageResponseLength * questionData.timesShown + wordCount) /
          totalResponses;

        // Update question
        await questionDoc.ref.update({
          timesShown: totalResponses,
          averageResponseLength: Math.round(newAverageLength),
          updatedAt: Timestamp.now(),
        });
      }
    } catch (error) {
      console.error('Error updating question statistics:', error);
      // Don't throw - response was saved successfully
    }

    return responseRef.id;
  } catch (error) {
    console.error('Error saving response:', error);
    throw new Error('Failed to save response');
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get a specific question by ID
 */
export async function getQuestionById(questionId: string): Promise<Question | null> {
  try {
    const db = getDb();

    const questionDoc = await db.collection('questions').doc(questionId).get();

    if (!questionDoc.exists) {
      return null;
    }

    return {
      id: questionDoc.id,
      ...questionDoc.data()
    } as Question;
  } catch (error) {
    console.error('Error getting question:', error);
    throw new Error('Failed to get question');
  }
}

/**
 * Get user's response streak (consecutive days answered)
 */
export async function getUserStreak(userId: string): Promise<number> {
  try {
    const db = getDb();

    const responsesSnapshot = await db
      .collection('responses')
      .where('userId', '==', userId)
      .where('deletedAt', '==', null)
      .orderBy('createdAt', 'desc')
      .limit(365)
      .get();

    if (responsesSnapshot.empty) {
      return 0;
    }

    // Calculate streak
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    const responseDates = responsesSnapshot.docs.map(doc => {
      const data = doc.data();
      const date = data.createdAt.toDate();
      date.setHours(0, 0, 0, 0);
      return date.getTime();
    });

    // Remove duplicates (multiple responses same day)
    const uniqueDates = [...new Set(responseDates)].sort((a, b) => b - a);

    for (const responseDate of uniqueDates) {
      const expectedDate = currentDate.getTime();

      if (responseDate === expectedDate) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (responseDate < expectedDate - 24 * 60 * 60 * 1000) {
        // More than 1 day gap
        break;
      }
    }

    return streak;
  } catch (error) {
    console.error('Error calculating user streak:', error);
    throw new Error('Failed to calculate user streak');
  }
}
