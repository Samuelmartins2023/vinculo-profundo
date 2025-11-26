import { auth } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';
import { DashboardNav } from '@/components/features/dashboard/DashboardNav';
import { MobileNav } from '@/components/features/dashboard/MobileNav';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop & Mobile Navbar */}
      <DashboardNav user={session.user} />

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6 md:py-8 pb-24 md:pb-8">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav />
    </div>
  );
}
