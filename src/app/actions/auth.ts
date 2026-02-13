'use server';

import { 
  signIn, 
  signUp, 
  signOut, 
  getCurrentUser,
  confirmSignUp,
  resendSignUpCode,
  autoSignIn,
} from 'aws-amplify/auth';
import { runWithAmplifyServerContext } from '@/lib/amplify-server-utils';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

// Helper function to format phone number to E.164 with null safety
function formatPhoneNumber(phone: string | null | undefined): string {
  // Handle null, undefined, or empty string
  if (!phone || phone.trim() === '') {
    throw new Error('Phone number is required');
  }

  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '');
  
  // Validate we have digits
  if (digits.length === 0) {
    throw new Error('Invalid phone number format');
  }

  // If it starts with country code, return as is with +
  if (digits.length === 11 && digits.startsWith('1')) {
    return `+${digits}`;
  }
  
  // If it's 10 digits, assume US/Canada (+1)
  if (digits.length === 10) {
    return `+1${digits}`;
  }
  
  // If it's more than 11 digits, assume international with country code
  if (digits.length > 11) {
    return `+${digits}`;
  }

  // For other cases, try to add + if the original had it
  if (phone.trim().startsWith('+')) {
    return `+${digits}`;
  }
  
  // Default: add + to the beginning
  return `+${digits}`;
}

// Sign Up Action with Phone Number
export async function handleSignUp(formData: FormData) {
  try {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const name = formData.get('name') as string;
    const phoneNumber = formData.get('phone') as string;

    // Validate required fields
    if (!email || !password || !name) {
      return {
        success: false,
        error: 'Email, password, and name are required',
      };
    }

    // Validate and format phone number
    let formattedPhone: string;
    try {
      formattedPhone = formatPhoneNumber(phoneNumber);
    } catch (phoneError: any) {
      return {
        success: false,
        error: phoneError.message || 'Invalid phone number',
      };
    }

    const { isSignUpComplete, userId, nextStep } = await signUp({
      username: email,
      password,
      options: {
        userAttributes: {
          email,
          name,
          phone_number: formattedPhone,
        },
        autoSignIn: true,
      },
    });

    return { 
      success: true, 
      isSignUpComplete,
      userId,
      nextStep: nextStep.signUpStep,
      email 
    };
  } catch (error: any) {
    console.error('Sign up error:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to sign up' 
    };
  }
}

// Confirm Sign Up with Email Verification
export async function handleConfirmSignUp(formData: FormData) {
  const email = formData.get('email') as string;
  const code = formData.get('code') as string;

  if (!email || !code) {
    return {
      success: false,
      error: 'Email and verification code are required',
    };
  }

  try {
    const { isSignUpComplete, nextStep } = await confirmSignUp({
      username: email,
      confirmationCode: code,
    });

    if (isSignUpComplete) {
      try {
        await autoSignIn();
        redirect('/dashboard');
      } catch (autoSignInError) {
        redirect('/login?verified=true');
      }
    }

    return { 
      success: true, 
      isSignUpComplete,
      nextStep: nextStep.signUpStep 
    };
  } catch (error: any) {
    console.error('Confirmation error:', error);
    return { 
      success: false, 
      error: error.message || 'Invalid confirmation code' 
    };
  }
}

// Resend Confirmation Code
export async function handleResendCode(email: string) {
  if (!email) {
    return {
      success: false,
      error: 'Email is required',
    };
  }

  try {
    await resendSignUpCode({
      username: email,
    });
    return { success: true, message: 'Confirmation code sent!' };
  } catch (error: any) {
    console.error('Resend code error:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to resend code' 
    };
  }
}

// Sign In Action
export async function handleSignIn(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return {
      success: false,
      error: 'Email and password are required',
    };
  }

  try {
    const { isSignedIn, nextStep } = await signIn({
      username: email,
      password,
    });

    if (isSignedIn) {
      redirect('/dashboard');
    }

    return { 
      success: true, 
      isSignedIn,
      nextStep: nextStep.signInStep 
    };
  } catch (error: any) {
    console.error('Sign in error:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to sign in' 
    };
  }
}

// Sign Out Action
export async function handleSignOut() {
  try {
    await signOut();
    redirect('/login');
  } catch (error: any) {
    console.error('Sign out error:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to sign out' 
    };
  }
}

// Get Authenticated User
export async function getAuthenticatedUser() {
  try {
    const cookieStore = cookies();
    
    return await runWithAmplifyServerContext({
      nextServerContext: { cookies: cookieStore },
      operation: async (contextSpec) => {
        const user = await getCurrentUser(contextSpec);
        return user;
      },
    });
  } catch (error) {
    return null;
  }
}