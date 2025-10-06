'use client';

import React, { useState, useEffect } from 'react';

interface TypingAnimationProps {
  text: string;
  className?: string;
  letterDelay?: number;
  startDelay?: number;
}

/**
 * Typing animation component that displays letters one by one
 * Creates a typewriter effect with customizable timing
 */
export function TypingAnimation({ 
  text, 
  className = '', 
  letterDelay = 200, 
  startDelay = 500 
}: TypingAnimationProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showCursor, setShowCursor] = useState(true);

  // cursor blinking effect
  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500);

    return () => clearInterval(cursorInterval);
  }, []);

  // typing animation logic
  useEffect(() => {
    if (currentIndex < text.length) {
      const timer = setTimeout(() => {
        setDisplayedText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, currentIndex === 0 ? startDelay : letterDelay);

      return () => clearTimeout(timer);
    }
  }, [currentIndex, text, letterDelay, startDelay]);

  // letters with spacing
  const letters = displayedText.split('').map((letter, index) => (
    <span 
      key={index}
      className="inline-block animate-fadeInUp opacity-0"
      style={{
        animationDelay: `${index * 0.1}s`,
        animationFillMode: 'forwards'
      }}
    >
      {letter === ' ' ? '\u00A0' : letter}
    </span>
  ));

  return (
    <div className={`font-bold tracking-wider ${className}`}>
      <div className="flex items-center justify-center space-x-4">
        {letters}
        {showCursor && (
          <span className="inline-block w-1 bg-blue-500 animate-pulse ml-2">|</span>
        )}
      </div>
    </div>
  );
}