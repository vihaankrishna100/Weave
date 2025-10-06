'use client';

import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { GraphCanvas } from '@/components/GraphCanvas';
import { AuthButton } from '@/components/AuthButton';
import { TypingAnimation } from '@/components/TypingAnimation';

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user: User | null) => {
      console.log('Auth state changed:', user?.email || 'signed out');
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-slate-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 relative overflow-hidden">
        <header className="border-b border-slate-200 bg-white/50 backdrop-blur-sm">
          <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-slate-900">Weave</h1>
            <span className="text-sm text-slate-600 font-medium">Vihaan Krishna</span>
          </div>
        </header>
        
        <div className="max-w-3xl mx-auto px-4 py-16 text-center relative z-10">
          <h2 className="text-2xl font-semibold text-slate-900 mb-4">
            Connect Your Thoughts
          </h2>
          <p className="text-slate-600 mb-8 max-w-md mx-auto">
            Create a visual map of your conversations and insights with AI agents. 
            Sign in to start building your thought network.
          </p>
        </div>

        {/* Centered sign-in button */}
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-white/20">
            <AuthButton user={user} onAuthChange={setUser} size="large" />
          </div>
        </div>

        {/* Big WEAVE typing animation at bottom */}
        <div className="absolute bottom-40 left-0 right-0 z-0">
          <TypingAnimation 
            text="W E A V E ."
            className="text-8xl md:text-9xl text-slate-300/40 text-center"
            letterDelay={300}
            startDelay={1000}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <h1 className="text-xl font-semibold text-slate-900">Weave</h1>
            <nav className="flex space-x-6">
              <span className="text-sm text-slate-900 font-medium border-b-2 border-primary pb-1">
                Graph
              </span>
              <a href="/chat" className="text-sm text-slate-500 hover:text-slate-700 transition-colors">
                Chat
              </a>
            </nav>
          </div>
          <div className="flex items-center space-x-3">
            {user && (
              <span className="text-sm text-slate-600 hidden sm:block">
                {user.displayName || user.email}
              </span>
            )}
            <AuthButton user={user} onAuthChange={setUser} />
          </div>
        </div>
      </header>

      <main className="h-[calc(100vh-73px)]">
        <GraphCanvas />
      </main>
    </div>
  );
}