/**
 * Application constants and configuration values
 */

// Node constraints
export const NODE_CONSTRAINTS = {
  MIN_WIDTH: 160,
  MIN_HEIGHT: 100,
  DEFAULT_WIDTH: 200,
  DEFAULT_HEIGHT: 120,
  PROXIMITY_THRESHOLD: 120,
} as const;

// Animation timing
export const ANIMATION_CONFIG = {
  CONNECTION_DURATION: 600,
  COMPILE_TIMEOUT: 10000,
  RETRY_ATTEMPTS: 2,
} as const;

// API configuration
export const API_CONFIG = {
  CHAT_ENDPOINT: '/api/chat',
  MODEL: 'gpt-3.5-turbo',
  MAX_TOKENS: 300,
  TEMPERATURE: 0.7,
} as const;

// UI text constants
export const UI_TEXT = {
  APP_TITLE: 'Weave - AI Conversation Graph',
  INSTRUCTIONS: 'Double-click to chat • Drag nodes close together until connect button appears • Multi-agent AI responses',
  WELCOME_TITLE: 'Welcome to Weave',
  WELCOME_SUBTITLE: 'Create conversation nodes and connect related ideas.',
  NO_MESSAGES: 'No messages yet',
  LOADING_TEXT: 'AI agents are discussing...',
  PLACEHOLDER_MESSAGE: 'Ask a question or share a thought...',
} as const;

// Agent names
export const AGENTS = {
  ATTUNE: 'attune',
  COMPASS: 'compass', 
  EASE: 'ease',
  MODERATOR: 'moderator',
} as const;