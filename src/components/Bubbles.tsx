'use client';

import React from 'react';
import { cn } from '@/lib/ui';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  isCrisis?: boolean;
  isTyping?: boolean;
}

interface BubblesProps {
  messages: Message[];
}

export function Bubbles({ messages }: BubblesProps) {
  return (
    <div className="space-y-4">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.isUser;
  const isModerator = !isUser && !message.isCrisis;
  
  return (
    <div
      className={cn(
        "flex w-full",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "max-w-[80%] rounded-lg px-4 py-3 shadow-sm",
          isUser && "bg-primary text-primary-foreground",
          !isUser && !message.isCrisis && "bg-card border",
          message.isCrisis && "bg-destructive/10 border border-destructive/20",
          isModerator && "border-primary/20 shadow-md ring-1 ring-primary/10"
        )}
      >
        {message.isTyping ? (
          <TypingContent content={message.content} />
        ) : (
          <div className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </div>
        )}
      </div>
    </div>
  );
}

function TypingContent({ content }: { content: string }) {
  return (
    <div className="text-sm leading-relaxed whitespace-pre-wrap">
      <TypingEffect text={content} />
    </div>
  );
}

function TypingEffect({ text }: { text: string }) {
  const [displayedText, setDisplayedText] = React.useState('');
  const [isComplete, setIsComplete] = React.useState(false);

  React.useEffect(() => {
    if (!text) return;
    
    setDisplayedText('');
    setIsComplete(false);
    
    let index = 0;
    const timer = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        setIsComplete(true);
        clearInterval(timer);
      }
    }, 30); // Adjust speed here

    return () => clearInterval(timer);
  }, [text]);

  return (
    <>
      {displayedText}
      {!isComplete && <span className="typing-cursor"></span>}
    </>
  );
}