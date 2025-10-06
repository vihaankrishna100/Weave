'use client';

import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { AuthButton } from '@/components/AuthButton';
import { Bubbles } from '@/components/Bubbles';
import { AgentThinkingBubble } from '@/components/ThinkingIndicator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send } from 'lucide-react';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  isCrisis?: boolean;
  isTyping?: boolean;
}

export function Chat() {
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showThinking, setShowThinking] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user: User | null) => {
      console.log('Auth state changed:', user?.email || 'signed out');
      setUser(user);
    });

    return () => unsubscribe();
  }, []);

  // Prevent sign out on navigation
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Don't sign out on page refresh
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading || !user) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      isUser: true
    };

    setMessages(prev => [...prev, userMessage]);
    const currentMessage = inputValue.trim();
    setInputValue('');
    setIsLoading(true);
    setShowThinking(true);

    // Add minimum delay to show thinking animation
    const startTime = Date.now();
    
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: currentMessage }),
      });

      const data = await response.json();
      
      // Ensure thinking animation shows for at least 1.5 seconds
      const elapsedTime = Date.now() - startTime;
      if (elapsedTime < 1500) {
        await new Promise(resolve => setTimeout(resolve, 1500 - elapsedTime));
      }
      
      setShowThinking(false);

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.crisis ? data.message : data.moderator,
        isUser: false,
        isCrisis: data.crisis,
        isTyping: !data.crisis
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setShowThinking(false);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: error instanceof Error ? error.message : 'Sorry, something went wrong. Please try again.',
        isUser: false
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <header className="border-b border-slate-200 bg-white/50 backdrop-blur-sm">
          <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-slate-900">MindWeave</h1>
            <AuthButton user={user} onAuthChange={setUser} />
          </div>
        </header>
        
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-semibold text-slate-900 mb-4">
            Welcome to MindWeave
          </h2>
          <p className="text-slate-600 mb-8 max-w-md mx-auto">
            A reflective space for students to explore thoughts and feelings. 
            Sign in to begin your conversation with our supportive agents.
          </p>
          <AuthButton user={user} onAuthChange={setUser} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="border-b border-slate-200 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <h1 className="text-xl font-semibold text-slate-900">Weave</h1>
            <nav className="flex space-x-6">
              <a href="/" className="text-sm text-slate-500 hover:text-slate-700 transition-colors">
                Graph
              </a>
              <span className="text-sm text-slate-900 font-medium border-b-2 border-primary pb-1">
                Chat
              </span>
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

      <main className="max-w-3xl mx-auto px-4 py-6">
        <div className="min-h-[calc(100vh-200px)] flex flex-col">
          <div className="flex-1 overflow-y-auto mb-6">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-600 mb-4">
                  Share what's on your mind. I'm here to listen and reflect with you.
                </p>
              </div>
            ) : (
              <div>
                <Bubbles messages={messages} />
                {showThinking && <AgentThinkingBubble />}
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-4">
            <div className="flex gap-3">
              <Input
                value={inputValue}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="What's on your mind?"
                disabled={isLoading}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || !inputValue.trim()}
                size="icon"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}