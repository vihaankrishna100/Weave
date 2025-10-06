'use client';

import { signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import { Button } from '@/components/ui/button';

interface AuthButtonProps {
  user: User | null;
  onAuthChange: (user: User | null) => void;
  size?: 'default' | 'large';
}

export function AuthButton({ user, onAuthChange, size = 'default' }: AuthButtonProps) {
  const handleSignIn = async () => {
    try {
      console.log('Starting Google Sign-In...');
      const result = await signInWithPopup(auth, googleProvider);
      console.log('Sign-in successful:', result.user);
      onAuthChange(result.user);
    } catch (error) {
      console.error('Sign-in error:', error);
      if (error instanceof Error) {
        console.error('Error message:', error.message);
      }
      if (error && typeof error === 'object' && 'code' in error) {
        console.error('Error code:', error.code);
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      // Don't call onAuthChange here, let the auth state listener handle it
    } catch (error) {
      console.error('Sign-out error:', error);
    }
  };

  if (user) {
    return (
      <Button 
        variant="outline" 
        onClick={handleSignOut}
        className="flex items-center gap-2"
      >
        {user.photoURL && (
          <img 
            src={user.photoURL} 
            alt="Profile" 
            className="w-6 h-6 rounded-full"
          />
        )}
        Sign Out
      </Button>
    );
  }

  return (
    <Button 
      onClick={handleSignIn}
      className={size === 'large' ? 'px-8 py-6 text-lg font-semibold' : ''}
      size={size === 'large' ? 'lg' : 'default'}
    >
      Sign In with Google
    </Button>
  );
}