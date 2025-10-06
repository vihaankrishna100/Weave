'use client';

import React from 'react';

export function ThinkingIndicator() {
  const [dots, setDots] = React.useState('.');
  const [phase, setPhase] = React.useState('Agents debating');
  
  React.useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '.' : prev + '.');
    }, 500);
    
    const phaseInterval = setInterval(() => {
      setPhase(prev => {
        const phases = ['Agents debating', 'Round 1 complete', 'Round 2 thinking', 'Moderator synthesizing'];
        const currentIndex = phases.indexOf(prev);
        return phases[(currentIndex + 1) % phases.length];
      });
    }, 2000);
    
    return () => {
      clearInterval(interval);
      clearInterval(phaseInterval);
    };
  }, []);

  return (
    <div className="flex flex-col space-y-2">
      <div className="flex items-center space-x-2 text-slate-500">
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
        <span className="text-sm font-medium">{phase}{dots}</span>
      </div>
      <div className="w-48 h-1 bg-slate-200 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full animate-pulse" style={{ width: '60%' }}></div>
      </div>
    </div>
  );
}

export function AgentThinkingBubble() {
  return (
    <div className="flex justify-start mb-4">
      <div className="max-w-[80%] rounded-lg px-4 py-3 bg-slate-100 border">
        <ThinkingIndicator />
      </div>
    </div>
  );
}