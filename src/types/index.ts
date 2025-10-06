/**
 * Core interfaces for the conversation graph system
 */

export interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

export interface ChatNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  content: string;
  messages: ChatMessage[];
  timestamp: Date;
  connections: string[];
}

export interface Connection {
  from: string;
  to: string;
}

export interface ProximityConnection {
  from: string;
  to: string;
}

export interface DebateRound {
  agent: string;
  response: string;
}

export interface DebateResult {
  round1: DebateRound[];
  round2: DebateRound[];
  moderator: string;
}

export interface ApiResponse {
  crisis?: boolean;
  reply?: string;
  moderator?: string;
  message?: string;
  debug?: {
    round1: DebateRound[];
    round2: DebateRound[];
  };
  error?: string;
}