import { handleConfirmSignUp, handleResendCode } from '@/app/actions/auth';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export default function ConfirmPage({
  searchParams,
}: {
  searchParams: { email?: string };
}) {
  const email = searchParams.email;

  if (!email) {
    redirect('/signup');
  }

  async function handleConfirm(formData: FormData) {
    'use server';
    const result = await handleConfirmSignUp(formData);
    return result;
  }

  async function handleResend() {
    'use server';
    if (!email) return { success: false };
    return await handleResendCode(email);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-md">
        <div>
          <h2 className="text-center text-3xl font-bold text-gray-900">
            Verify your email
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            We sent a verification code to
          </p>
          <p className="text-center text-sm font-medium text-gray-900">
            {email}
          </p>
        </div>

        <form action={handleConfirm} className="mt-8 space-y-6">
          <input type="hidden" name="email" value={email} />
          
          <div>
            <label htmlFor="code" className="block text-sm font-medium text-gray-700">
              Verification Code
            </label>
            <input
              id="code"
              name="code"
              type="text"
              required
              maxLength={6}
              pattern="[0-9]{6}"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-center text-2xl tracking-widest shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
              placeholder="000000"
              autoComplete="one-time-code"
            />
            <p className="mt-1 text-xs text-gray-500">
              Enter the 6-digit code sent to your email
            </p>
          </div>

          <button
            type="submit"
            className="flex w-full justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Verify Email
          </button>
        </form>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            Didn't receive the code?
          </p>
          <form action={handleResend}>
            <button
              type="submit"
              className="mt-2 text-sm font-medium text-blue-600 hover:text-blue-500"
            >
              Resend verification code
            </button>
          </form>
        </div>

        <div className="text-center">
          <Link
            href="/signup"
            className="text-sm text-gray-600 hover:text-gray-500"
          >
            ← Back to sign up
          </Link>
        </div>
      </div>
    </div>
  );
}