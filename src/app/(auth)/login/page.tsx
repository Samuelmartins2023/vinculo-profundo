import { AuthLayout } from '@/components/features/auth/AuthLayout';
import { LoginForm } from '@/components/features/auth/LoginForm';
import { GoogleButton } from '@/components/features/auth/GoogleButton';

export const metadata = {
  title: 'Login',
  description: 'Sign in to your account',
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to your Vinculo Profundo account"
    >
      <div className="space-y-4">
        <GoogleButton />

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>

        <LoginForm />
      </div>
    </AuthLayout>
  );
}
