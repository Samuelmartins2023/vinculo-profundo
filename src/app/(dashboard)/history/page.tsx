import { auth } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';
import { getUserResponses } from '@/lib/db/queries';
import { ResponseHistory } from '@/components/features/dashboard/ResponseHistory';

export const metadata = {
  title: 'Response History | Vinculo Profundo',
  description: 'View all your reflections',
};

export default async function HistoryPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  const responses = await getUserResponses(session.user.id, 50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">
          Your Reflections
        </h1>
        <p className="text-muted-foreground">
          A complete history of your daily reflections
        </p>
      </div>

      <ResponseHistory responses={responses} limit={50} />
    </div>
  );
}
