import { AuthLayout } from '@/components/features/auth/AuthLayout';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const metadata = {
  title: 'Verify Email',
  description: 'Please verify your email address',
};

export default function VerifyEmailPage() {
  return (
    <AuthLayout
      title="Check your email"
      description="We sent a verification link to your email"
    >
      <div className="text-center space-y-4">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
          <svg
            className="h-6 w-6 text-primary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>

        <p className="text-sm text-muted-foreground">
          Click the link in the email to verify your account. If you don&apos;t see the email,
          check your spam folder.
        </p>

        <div className="pt-4">
          <Button variant="outline" asChild className="w-full">
            <Link href="/login">Back to login</Link>
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
}
