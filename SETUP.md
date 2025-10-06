# MindWeave Setup Instructions

## Prerequisites
- Node.js 18+ installed
- Package manager (npm, yarn, or pnpm)
- OpenAI API key
- Firebase project with Google Auth enabled

## Quick Start

1. **Install Dependencies**
   ```bash
   pnpm install
   # or
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env.local
   ```
   
   Then edit `.env.local` with your actual values:
   ```env
   OPENAI_API_KEY=sk-your-openai-key-here
   NEXT_PUBLIC_FIREBASE_API_KEY=your-firebase-api-key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   NEXT_PUBLIC_FIREBASE_SENDER_ID=123456789
   NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
   ```

3. **Run Development Server**
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

4. **Open Browser**
   Navigate to http://localhost:3000

## Vercel Deployment

1. **Connect Repository**
   - Push to GitHub
   - Import to Vercel

2. **Environment Variables**
   Add all variables from `.env.local` to Vercel dashboard:
   - Settings > Environment Variables
   - Add for Production, Preview, and Development

3. **Deploy**
   Vercel will auto-deploy on push to main branch

## Testing the Multi-Agent System

Try these example prompts:
- "I'm feeling overwhelmed with my coursework"
- "I had a fight with my roommate and don't know what to do"
- "I'm anxious about an upcoming presentation"

The system will:
1. Check for crisis keywords
2. Run internal 2-round agent debate
3. Return synthesized response with typing effect

## Crisis Testing (returns safety card)
- "I want to hurt myself"
- "I have no reason to live"

## Troubleshooting

**OpenAI API Error**: Verify OPENAI_API_KEY is set correctly
**Firebase Auth Error**: Check all Firebase config variables
**TypeScript Errors**: Run `npm run build` to check for issues