import { AuthLayout } from '@/components/features/auth/AuthLayout';
import { RegisterForm } from '@/components/features/auth/RegisterForm';
import { GoogleButton } from '@/components/features/auth/GoogleButton';

export const metadata = {
  title: 'Sign Up',
  description: 'Create your account',
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create an account"
      description="Get started with Vinculo Profundo"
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

        <RegisterForm />
      </div>
    </AuthLayout>
  );
}
