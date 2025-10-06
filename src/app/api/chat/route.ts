/**
 * Chat API endpoint for handling AI conversation requests
 * Processes user messages through multi-agent debate system
 * Includes safety filtering and error handling
 */
import { NextRequest, NextResponse } from 'next/server';
import { checkForCrisis, SAFETY_CARD } from '@/lib/safety';
import { runAgentDebate } from '@/lib/debate';

/**
 * POST handler for chat API endpoint
 * Validates input, performs safety checks, and executes AI debate
 * @param request - NextRequest containing user message
 * @returns NextResponse with AI response or error
 */
export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Safety filtering for harmful content
    if (checkForCrisis(message)) {
      return NextResponse.json({
        crisis: true,
        message: SAFETY_CARD
      });
    }

    // Execute multi-agent debate system
    try {
      const debateResult = await runAgentDebate(message);
      
      return NextResponse.json({
        crisis: false,
        reply: debateResult.moderator, // Use 'reply' field for consistency
        moderator: debateResult.moderator,
        // Include debug info (can be toggled in UI)
        debug: {
          round1: debateResult.round1,
          round2: debateResult.round2
        }
      });
    } catch (error) {
      console.error('Debate error:', error);
      
      // Handle missing OpenAI API key
      if (error instanceof Error && error.message === 'OpenAI API key is missing') {
        return NextResponse.json(
          { error: 'OpenAI API key is not configured. Please add OPENAI_API_KEY to your environment variables.' },
          { status: 500 }
        );
      }

      // Generic error response for system failures
      return NextResponse.json(
        { error: 'The system couldn\'t complete the reflection. Please try again.' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Request error:', error);
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}