/**
 * Seed script for initial questions
 * Run with: npm run db:seed
 */

import { initializeFirebaseAdmin } from '../src/lib/db/firebase';
import { collection, addDoc, Timestamp } from 'firebase-admin/firestore';
import type { Question, QuestionCategory, QuestionDifficulty } from '../src/lib/db/schema';

interface QuestionSeed {
  text: string;
  category: QuestionCategory;
  difficulty: QuestionDifficulty;
  tags: string[];
}

// ============================================
// 50 DAILY REFLECTION QUESTIONS
// ============================================

const questions: QuestionSeed[] = [
  // REFLECTION (12 questions)
  {
    text: 'What was the most meaningful moment of your day today?',
    category: 'reflection',
    difficulty: 'easy',
    tags: ['daily', 'mindfulness', 'awareness'],
  },
  {
    text: 'What challenged you today, and how did you respond?',
    category: 'reflection',
    difficulty: 'medium',
    tags: ['challenges', 'resilience', 'problem-solving'],
  },
  {
    text: 'If you could relive one moment from today, which would it be and why?',
    category: 'reflection',
    difficulty: 'medium',
    tags: ['appreciation', 'presence', 'awareness'],
  },
  {
    text: 'What did you learn about yourself today?',
    category: 'reflection',
    difficulty: 'deep',
    tags: ['self-awareness', 'learning', 'personal-growth'],
  },
  {
    text: 'How did you show up differently today compared to yesterday?',
    category: 'reflection',
    difficulty: 'medium',
    tags: ['change', 'evolution', 'self-improvement'],
  },
  {
    text: 'What emotion dominated your day, and what triggered it?',
    category: 'reflection',
    difficulty: 'deep',
    tags: ['emotions', 'triggers', 'emotional-intelligence'],
  },
  {
    text: 'What pattern or habit did you notice in yourself today?',
    category: 'reflection',
    difficulty: 'medium',
    tags: ['habits', 'patterns', 'self-observation'],
  },
  {
    text: 'What conversation or interaction made you think differently today?',
    category: 'reflection',
    difficulty: 'medium',
    tags: ['conversations', 'perspectives', 'learning'],
  },
  {
    text: 'What decision are you most proud of from today?',
    category: 'reflection',
    difficulty: 'easy',
    tags: ['decisions', 'pride', 'achievements'],
  },
  {
    text: 'How did your values guide your actions today?',
    category: 'reflection',
    difficulty: 'deep',
    tags: ['values', 'integrity', 'alignment'],
  },
  {
    text: 'What assumptions did you question today?',
    category: 'reflection',
    difficulty: 'deep',
    tags: ['assumptions', 'critical-thinking', 'awareness'],
  },
  {
    text: 'What made you smile or laugh today?',
    category: 'reflection',
    difficulty: 'easy',
    tags: ['joy', 'humor', 'positivity'],
  },

  // GROWTH (11 questions)
  {
    text: 'What skill or knowledge did you develop today?',
    category: 'growth',
    difficulty: 'easy',
    tags: ['learning', 'skills', 'development'],
  },
  {
    text: 'What mistake did you make today, and what will you do differently next time?',
    category: 'growth',
    difficulty: 'medium',
    tags: ['mistakes', 'learning', 'improvement'],
  },
  {
    text: 'How did you step outside your comfort zone today?',
    category: 'growth',
    difficulty: 'medium',
    tags: ['comfort-zone', 'courage', 'risk-taking'],
  },
  {
    text: 'What feedback did you receive today, and how will you apply it?',
    category: 'growth',
    difficulty: 'medium',
    tags: ['feedback', 'improvement', 'learning'],
  },
  {
    text: 'What would doing 1% better tomorrow look like for you?',
    category: 'growth',
    difficulty: 'medium',
    tags: ['improvement', 'incremental-progress', 'goals'],
  },
  {
    text: 'What limiting belief did you challenge today?',
    category: 'growth',
    difficulty: 'deep',
    tags: ['beliefs', 'mindset', 'transformation'],
  },
  {
    text: 'How did you invest in your future self today?',
    category: 'growth',
    difficulty: 'medium',
    tags: ['investment', 'future', 'self-care'],
  },
  {
    text: 'What new perspective or idea did you encounter today?',
    category: 'growth',
    difficulty: 'easy',
    tags: ['ideas', 'perspectives', 'learning'],
  },
  {
    text: 'What strength did you discover or develop today?',
    category: 'growth',
    difficulty: 'medium',
    tags: ['strengths', 'development', 'self-discovery'],
  },
  {
    text: 'How did you practice being a beginner today?',
    category: 'growth',
    difficulty: 'deep',
    tags: ['beginner-mind', 'learning', 'humility'],
  },
  {
    text: 'What question are you sitting with right now?',
    category: 'growth',
    difficulty: 'deep',
    tags: ['curiosity', 'inquiry', 'exploration'],
  },

  // GRATITUDE (9 questions)
  {
    text: 'Who or what are you most grateful for today?',
    category: 'gratitude',
    difficulty: 'easy',
    tags: ['appreciation', 'thankfulness', 'relationships'],
  },
  {
    text: 'What simple pleasure brought you joy today?',
    category: 'gratitude',
    difficulty: 'easy',
    tags: ['joy', 'simplicity', 'appreciation'],
  },
  {
    text: 'What opportunity did you have today that others might not?',
    category: 'gratitude',
    difficulty: 'medium',
    tags: ['privilege', 'opportunities', 'awareness'],
  },
  {
    text: 'What part of your body or health are you grateful for today?',
    category: 'gratitude',
    difficulty: 'easy',
    tags: ['health', 'body', 'well-being'],
  },
  {
    text: 'What challenge are you grateful for, in retrospect?',
    category: 'gratitude',
    difficulty: 'deep',
    tags: ['challenges', 'growth', 'perspective'],
  },
  {
    text: 'Who made your day better, and how can you thank them?',
    category: 'gratitude',
    difficulty: 'easy',
    tags: ['relationships', 'appreciation', 'kindness'],
  },
  {
    text: 'What resource or tool are you grateful to have access to?',
    category: 'gratitude',
    difficulty: 'easy',
    tags: ['resources', 'privilege', 'appreciation'],
  },
  {
    text: 'What aspect of your work or career are you grateful for today?',
    category: 'gratitude',
    difficulty: 'medium',
    tags: ['work', 'career', 'purpose'],
  },
  {
    text: 'What moment of beauty did you witness today?',
    category: 'gratitude',
    difficulty: 'easy',
    tags: ['beauty', 'awareness', 'presence'],
  },

  // GOALS (9 questions)
  {
    text: 'What progress did you make toward your goals today?',
    category: 'goals',
    difficulty: 'easy',
    tags: ['progress', 'achievements', 'goals'],
  },
  {
    text: 'What is one thing you can do tomorrow to move closer to your dreams?',
    category: 'goals',
    difficulty: 'medium',
    tags: ['planning', 'action', 'dreams'],
  },
  {
    text: 'What is your most important priority right now, and did you honor it today?',
    category: 'goals',
    difficulty: 'medium',
    tags: ['priorities', 'focus', 'alignment'],
  },
  {
    text: 'What are you building, and why does it matter?',
    category: 'goals',
    difficulty: 'deep',
    tags: ['purpose', 'vision', 'meaning'],
  },
  {
    text: 'How did you align your daily actions with your long-term vision today?',
    category: 'goals',
    difficulty: 'medium',
    tags: ['alignment', 'vision', 'consistency'],
  },
  {
    text: 'What obstacle stands between you and your goal, and how will you overcome it?',
    category: 'goals',
    difficulty: 'deep',
    tags: ['obstacles', 'problem-solving', 'strategy'],
  },
  {
    text: 'What would success look like for you this week?',
    category: 'goals',
    difficulty: 'easy',
    tags: ['success', 'planning', 'vision'],
  },
  {
    text: 'How did you say no to distractions today?',
    category: 'goals',
    difficulty: 'medium',
    tags: ['focus', 'discipline', 'boundaries'],
  },
  {
    text: 'What legacy are you building with your daily choices?',
    category: 'goals',
    difficulty: 'deep',
    tags: ['legacy', 'impact', 'purpose'],
  },

  // MINDFULNESS (9 questions)
  {
    text: 'What did you notice today that you usually overlook?',
    category: 'mindfulness',
    difficulty: 'medium',
    tags: ['awareness', 'presence', 'observation'],
  },
  {
    text: 'How did your body feel at different points throughout the day?',
    category: 'mindfulness',
    difficulty: 'easy',
    tags: ['body-awareness', 'sensations', 'well-being'],
  },
  {
    text: 'What moment today were you fully present for?',
    category: 'mindfulness',
    difficulty: 'medium',
    tags: ['presence', 'awareness', 'attention'],
  },
  {
    text: 'What sounds, smells, or sensations stood out to you today?',
    category: 'mindfulness',
    difficulty: 'easy',
    tags: ['senses', 'awareness', 'perception'],
  },
  {
    text: 'When did you feel most at peace today?',
    category: 'mindfulness',
    difficulty: 'easy',
    tags: ['peace', 'calm', 'well-being'],
  },
  {
    text: 'What thought kept recurring today, and what is it trying to tell you?',
    category: 'mindfulness',
    difficulty: 'deep',
    tags: ['thoughts', 'patterns', 'self-awareness'],
  },
  {
    text: 'How did you practice self-compassion today?',
    category: 'mindfulness',
    difficulty: 'medium',
    tags: ['self-compassion', 'kindness', 'well-being'],
  },
  {
    text: 'What transition or change did you experience today, and how did you navigate it?',
    category: 'mindfulness',
    difficulty: 'medium',
    tags: ['transitions', 'change', 'adaptability'],
  },
  {
    text: 'Where did your attention wander today, and what brought you back?',
    category: 'mindfulness',
    difficulty: 'deep',
    tags: ['attention', 'focus', 'awareness'],
  },
];

// ============================================
// SEED FUNCTION
// ============================================

async function seedQuestions() {
  console.log('🌱 Starting question seed...\n');

  try {
    // Initialize Firebase
    console.log('📦 Initializing Firebase Admin SDK...');
    const db = initializeFirebaseAdmin();
    console.log('✅ Firebase initialized\n');

    // Get questions collection reference
    const questionsRef = collection(db, 'questions');

    // Track statistics
    let successCount = 0;
    let errorCount = 0;
    const categoryCount: Record<QuestionCategory, number> = {
      reflection: 0,
      growth: 0,
      gratitude: 0,
      goals: 0,
      mindfulness: 0,
    };

    console.log(`📝 Inserting ${questions.length} questions...\n`);

    // Insert all questions
    for (const questionSeed of questions) {
      try {
        const questionData: Omit<Question, 'id'> = {
          text: questionSeed.text,
          category: questionSeed.category,
          difficulty: questionSeed.difficulty,
          tags: questionSeed.tags,
          active: true,
          timesShown: 0,
          averageResponseLength: 0,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        };

        await addDoc(questionsRef, questionData);

        successCount++;
        categoryCount[questionSeed.category]++;

        // Progress indicator
        process.stdout.write(`✓ ${successCount}/${questions.length} `);
        if (successCount % 10 === 0) {
          process.stdout.write('\n');
        }
      } catch (error) {
        errorCount++;
        console.error(`\n❌ Error inserting question: "${questionSeed.text.substring(0, 50)}..."`, error);
      }
    }

    console.log('\n\n✅ Seed completed!\n');

    // Print statistics
    console.log('📊 Statistics:');
    console.log(`   Total inserted: ${successCount}`);
    console.log(`   Errors: ${errorCount}`);
    console.log('\n📈 By category:');
    console.log(`   Reflection: ${categoryCount.reflection}`);
    console.log(`   Growth: ${categoryCount.growth}`);
    console.log(`   Gratitude: ${categoryCount.gratitude}`);
    console.log(`   Goals: ${categoryCount.goals}`);
    console.log(`   Mindfulness: ${categoryCount.mindfulness}`);

    console.log('\n🎉 Seed script finished successfully!');

    // Exit successfully
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Fatal error during seed:', error);
    process.exit(1);
  }
}

// ============================================
// RUN SEED
// ============================================

// Check for required environment variables
const requiredEnvVars = [
  'FIREBASE_ADMIN_PROJECT_ID',
  'FIREBASE_ADMIN_CLIENT_EMAIL',
  'FIREBASE_ADMIN_PRIVATE_KEY',
];

const missingEnvVars = requiredEnvVars.filter((varName) => !process.env[varName]);

if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:');
  missingEnvVars.forEach((varName) => {
    console.error(`   - ${varName}`);
  });
  console.error('\nPlease set these in your .env.local file');
  process.exit(1);
}

// Run seed
seedQuestions();
