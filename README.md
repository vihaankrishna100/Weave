# MindWeave

A chat-first, reflective multi-agent app for students built with Next.js 15, TypeScript, and Firebase Auth.

## Features

- Multi-agent AI system with internal debate mechanism
- Firebase Google Authentication
- Real-time typing effects
- Crisis detection and safety protocols
- Clean, modern UI with Tailwind CSS
- No mock mode - production ready

## Setup Instructions

### 1. Install Dependencies

```bash
pnpm install
```

# Weave 🕸️

A conversational AI app that lets you create and connect ideas through an interactive node-based interface. Built with multi-agent AI system for thoughtful, nuanced responses.

## What it does

Weave helps you organize conversations and thoughts visually. Create nodes for different topics, chat with AI agents, and connect related ideas together. The AI uses a multi-agent debate system where three agents (Attune, Compass, Ease) discuss internally before giving you a final response.

## Features

- 🎯 **Interactive Node Canvas** - Drag, resize, and organize conversation nodes
- 🤖 **Multi-Agent AI** - Internal agent debate for thoughtful responses  
- 🔗 **Drag-to-Connect** - Drag nodes close together to link related conversations
- 💬 **Real-time Chat** - Double-click any node to start chatting
- 🎨 **Clean UI** - Modern interface with smooth animations
- 🔒 **Built-in Safety** - Content filtering for appropriate conversations

## Quick Start

1. **Clone and install**
   ```bash
   git clone <your-repo>
   cd weave
   npm install
   ```

2. **Set up environment**
   ```bash
   cp .env.local.example .env.local
   # Add your OpenAI API key and Firebase config
   ```

3. **Run the app**
   ```bash
   npm run dev
   ```

4. **Start creating**
   - Click "Add Node" to create your first conversation node
   - Double-click nodes to chat with AI
   - Drag nodes close together to connect them

## How to Use

### Creating Conversations
- Click the "Add Node" button to create a new conversation
- Double-click any node to open the chat panel
- Type your message and get thoughtful AI responses

### Connecting Ideas  
- Drag one node close to another until you see the connect button
- Click "Connect" to link related conversations
- Connected nodes show visual relationship lines

### Managing Nodes
- Drag nodes around to organize your workspace
- Resize nodes by dragging the corner handles
- Delete nodes using the trash icon
- Select multiple nodes with Shift+click

## The AI System

Weave uses a unique multi-agent debate system:

1. **Attune** - Focuses on emotional understanding and empathy
2. **Compass** - Provides perspective and values-based guidance  
3. **Ease** - Offers practical steps and actionable advice
4. **Moderator** - Synthesizes all perspectives into a final response

This creates more thoughtful, nuanced responses compared to single-agent systems.

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **AI**: OpenAI GPT-3.5-turbo with custom multi-agent system
- **Auth**: Firebase Authentication
- **Deployment**: Vercel (recommended)

## Project Structure

```
src/
├── app/                     # Next.js App Router
│   ├── api/                # Backend API routes
│   │   └── chat/          # Chat endpoint for AI interactions
│   ├── layout.tsx         # Root layout component
│   └── page.tsx           # Homepage component
├── components/             # Frontend React components
│   ├── GraphCanvas.tsx    # Main node-based interface
│   ├── Chat.tsx           # Traditional chat interface
│   ├── AuthButton.tsx     # Authentication component
│   └── ui/                # Reusable UI components (shadcn/ui)
├── lib/                   # Backend business logic
│   ├── debate.ts          # Multi-agent AI system
│   ├── prompts.ts         # AI agent personality definitions
│   ├── safety.ts          # Content safety filtering
│   └── firebase.ts        # Firebase configuration
├── types/                 # Shared TypeScript interfaces
│   └── index.ts          # Core type definitions
├── constants/             # Application constants
│   └── index.ts          # Configuration values and UI text
├── utils/                 # Utility functions
│   └── index.ts          # Helper functions for calculations
└── styles/               # Global CSS styles
    └── globals.css       # Tailwind CSS and custom styles
```

### Architecture Overview

- **Frontend**: React components with TypeScript for type safety
- **Backend**: Next.js API routes handling AI interactions and business logic  
- **AI System**: Multi-agent debate system with OpenAI integration
- **State Management**: React hooks for local component state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Authentication**: Firebase Auth with Google sign-in

## Configuration

### Environment Variables

Create a `.env.local` file with:

```env
# OpenAI API
OPENAI_API_KEY=your_openai_api_key

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

```

### Firebase Setup

1. Create a new Firebase project
2. Enable Authentication with Google provider
3. Add your domain to authorized domains
4. Copy the config to your `.env.local`

## Development

### Running Locally
```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run lint       # Run ESLint
```

### Key Files to Know

- `src/components/GraphCanvas.tsx` - Main interface component
- `src/lib/debate.ts` - Multi-agent AI logic
- `src/app/api/chat/route.ts` - API endpoint for chat
- `src/lib/prompts.ts` - AI agent personality definitions

## Troubleshooting

### No AI Responses
- Check that your OpenAI API key is set correctly
- App will fall back to intelligent mock responses if API is unavailable
- Check browser console for error messages

### Drag Issues
- Make sure you're dragging from the node content area
- Proximity connect works better than shift+click selection
- Text selection during drag should be disabled automatically

### Firebase Auth Issues
- Verify your Firebase config is correct
- Check that Google auth is enabled in Firebase console
- Make sure your domain is in the authorized domains list

## Contributing

Feel free to open issues or submit PRs. This is a personal project but I'm happy to collaborate!

## License

MIT License - see LICENSE file for details

---

Built with ❤️ for better conversations and connected thinking.

## Deployment on Vercel

### 1. Connect Repository

1. Push your code to GitHub
2. Import the project to Vercel from your GitHub repository

### 2. Add Environment Variables

In your Vercel project dashboard:

1. Go to Settings > Environment Variables
2. Add all the environment variables from your `.env.local` file
3. Make sure to add them for all environments (Production, Preview, Development)

### 3. Deploy

Vercel will automatically deploy your application. The build should complete successfully if all environment variables are properly set.

## Agent System

The app uses a multi-agent debate system:

- **Attune**: Mirrors emotions and needs
- **Compass**: Provides values-focused questions and reframes
- **Ease**: Suggests micro-actions (≤2 minutes each)
- **Moderator**: Synthesizes the debate into a final response

The agents debate internally through two rounds before the Moderator produces the user-visible response.

## Safety Features

- Crisis keyword detection
- Safety card with support resources
- No clinical advice or diagnosis
- Supportive, non-judgmental tone

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Authentication**: Firebase Auth (Google)
- **AI**: OpenAI GPT-4
- **Deployment**: Vercel