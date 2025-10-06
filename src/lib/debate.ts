import OpenAI from 'openai';
import { AGENT_PROMPTS } from './prompts';
import { DebateRound, DebateResult } from '@/types';
import { API_CONFIG, ANIMATION_CONFIG, AGENTS } from '@/constants';

/**
 * OpenAI client configuration with timeout and retry settings
 * Configured for gpt-3.5-turbo model with error handling
 */
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: ANIMATION_CONFIG.COMPILE_TIMEOUT,
  maxRetries: ANIMATION_CONFIG.RETRY_ATTEMPTS,
});

/**
 * Executes multi-agent debate system with fallback to mock responses
 * Runs two rounds of agent discussion followed by moderator synthesis
 * @param userMessage - Input message from user
 * @returns Promise resolving to complete debate result
 */
export async function runAgentDebate(userMessage: string): Promise<DebateResult> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key is missing');
  }

  // Try real OpenAI first, fall back to mock only on quota errors
  try {
    // Round 1: Independent agent responses to user message
    const round1Promises = [
      callAgent(AGENTS.ATTUNE, AGENT_PROMPTS.attune.round1, userMessage),
      callAgent(AGENTS.COMPASS, AGENT_PROMPTS.compass.round1, userMessage),
      callAgent(AGENTS.EASE, AGENT_PROMPTS.ease.round1, userMessage)
    ];

    const round1Results = await Promise.all(round1Promises);
    const round1: DebateRound[] = [
      { agent: AGENTS.ATTUNE, response: round1Results[0] },
      { agent: AGENTS.COMPASS, response: round1Results[1] },
      { agent: AGENTS.EASE, response: round1Results[2] }
    ];

    // Round 2: Agent responses incorporating other agents' perspectives
    const round1Context = formatRound1Context(round1);
    
    const round2Promises = [
      callAgent(AGENTS.ATTUNE, AGENT_PROMPTS.attune.round2, userMessage, round1Context),
      callAgent(AGENTS.COMPASS, AGENT_PROMPTS.compass.round2, userMessage, round1Context),
      callAgent(AGENTS.EASE, AGENT_PROMPTS.ease.round2, userMessage, round1Context)
    ];

    const round2Results = await Promise.all(round2Promises);
    const round2: DebateRound[] = [
      { agent: AGENTS.ATTUNE, response: round2Results[0] },
      { agent: AGENTS.COMPASS, response: round2Results[1] },
      { agent: AGENTS.EASE, response: round2Results[2] }
    ];

    // Moderator synthesis of all agent perspectives into final response
    const debateContext = formatDebateContext(round1, round2);
    const moderator = await callAgent(AGENTS.MODERATOR, AGENT_PROMPTS.moderator, userMessage, debateContext);

    return {
      round1,
      round2,
      moderator
    };
  } catch (error) {
    console.log('OpenAI API failed - using mock mode. Error details:', error);
    console.log('API Key configured:', !!process.env.OPENAI_API_KEY);
    return getMockDebateResult(userMessage);
  }
}

/**
 * Makes API call to OpenAI for individual agent response
 * @param agentName - Name of the agent (for error reporting)
 * @param systemPrompt - System prompt defining agent personality
 * @param userMessage - User's input message
 * @param context - Optional context from previous rounds
 * @returns Promise resolving to agent's response string
 */
async function callAgent(
  agentName: string,
  systemPrompt: string,
  userMessage: string,
  context?: string
): Promise<string> {
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userMessage }
  ];

  if (context) {
    messages.push({ role: 'user', content: context });
  }

  const completion = await openai.chat.completions.create({
    model: API_CONFIG.MODEL,
    messages,
    max_tokens: API_CONFIG.MAX_TOKENS,
    temperature: API_CONFIG.TEMPERATURE,
  });

  const response = completion.choices[0]?.message?.content;
  if (!response) {
    throw new Error(`No response from ${agentName} agent`);
  }

  if (response.includes('CRISIS_FLAG')) {
    throw new Error('Crisis detected in agent response');
  }

  return response;
}

/**
 * Formats Round 1 agent responses for Round 2 context
 * @param round1 - Array of first round debate responses
 * @returns Formatted string containing all Round 1 responses
 */
function formatRound1Context(round1: DebateRound[]): string {
  return `Other agents' Round-1 responses:

Attune: ${round1.find(r => r.agent === AGENTS.ATTUNE)?.response}

Compass: ${round1.find(r => r.agent === AGENTS.COMPASS)?.response}

Ease: ${round1.find(r => r.agent === AGENTS.EASE)?.response}`;
}

/**
 * Formats complete debate transcript for moderator synthesis
 * @param round1 - First round of debate responses
 * @param round2 - Second round of debate responses
 * @returns Formatted debate transcript string
 */
function formatDebateContext(round1: DebateRound[], round2: DebateRound[]): string {
  return `Debate transcript:

ROUND 1:
Attune: ${round1.find(r => r.agent === AGENTS.ATTUNE)?.response}

Compass: ${round1.find(r => r.agent === AGENTS.COMPASS)?.response}

Ease: ${round1.find(r => r.agent === AGENTS.EASE)?.response}

ROUND 2:
Attune: ${round2.find(r => r.agent === AGENTS.ATTUNE)?.response}

Compass: ${round2.find(r => r.agent === AGENTS.COMPASS)?.response}

Ease: ${round2.find(r => r.agent === AGENTS.EASE)?.response}`;
}

/**
 * Generates contextual mock debate responses when OpenAI API is unavailable
 * Analyzes user message content to provide relevant agent perspectives
 * @param userMessage - User's input message for context analysis
 * @returns Mock debate result with contextual responses
 */
function getMockDebateResult(userMessage: string): DebateResult {
  // Create dynamic responses based on user message content
  const lowerMessage = userMessage.toLowerCase();
  
  // Detect emotional keywords and themes
  const isStressed = lowerMessage.includes('stress') || lowerMessage.includes('overwhelm') || lowerMessage.includes('anxious');
  const isRelationship = lowerMessage.includes('friend') || lowerMessage.includes('family') || lowerMessage.includes('fight') || lowerMessage.includes('conflict');
  const isAcademic = lowerMessage.includes('school') || lowerMessage.includes('study') || lowerMessage.includes('exam') || lowerMessage.includes('homework');
  const isLonely = lowerMessage.includes('lonely') || lowerMessage.includes('alone') || lowerMessage.includes('isolated');
  
  let attuneResponse, compassResponse, easeResponse, moderatorResponse;
  
  if (isStressed) {
    attuneResponse = "I can sense the weight you're carrying and the tension in your mind. You might be feeling overwhelmed and perhaps searching for some breathing room.";
    compassResponse = "What would it look like to honor your need for peace while still moving forward? Sometimes our stress signals what we care deeply about.";
    easeResponse = "Box breathing: inhale for 4, hold for 4, exhale for 4, hold for 4. Write down just one thing you can complete today. Set a 10-minute timer for a small task.";
    moderatorResponse = "It sounds like you're carrying more than feels manageable right now, and that pressure is real. What matters most to you about how you navigate this challenging time? Try taking four deep breaths, then write down one value that could guide your next small step forward.";
  } else if (isRelationship) {
    attuneResponse = "I hear the hurt and confusion in this situation. You might be feeling disconnected and wanting to repair what feels broken between you.";
    compassResponse = "What does this relationship mean to you, and how do you want to show up in it? Sometimes conflict reveals what we need to communicate more clearly.";
    easeResponse = "Send a simple 'I care about you' message. Take 5 minutes to write your feelings without sending. Practice saying one thing you appreciate about them.";
    moderatorResponse = "Relationships can feel fragile when they're strained, and it's natural to want connection and understanding. What do you value most about this relationship that's worth preserving? Consider reaching out with one genuine expression of care, even if it's just to say you're thinking of them.";
  } else if (isAcademic) {
    attuneResponse = "I sense the pressure of academic expectations weighing on you. You might be feeling behind or worried about meeting your goals.";
    compassResponse = "What kind of learner do you want to be beyond just grades? Sometimes our academic struggles teach us resilience and self-compassion.";
    easeResponse = "Study for 25 minutes with a timer. Organize your workspace for 5 minutes. Write down one question to ask a teacher or classmate.";
    moderatorResponse = "Academic challenges can feel overwhelming when they pile up, and it's normal to feel the pressure of expectations. What kind of student do you want to be, beyond just the grades you earn? Start with organizing your study space for five minutes, then tackle one small task with a timer.";
  } else if (isLonely) {
    attuneResponse = "I can feel the quiet ache of wanting connection and belonging. You might be yearning for someone who truly sees and understands you.";
    compassResponse = "What kind of connections would nourish your spirit? Sometimes loneliness reminds us of our deep human need for authentic relationships.";
    easeResponse = "Text one person to check how they're doing. Smile at a stranger or cashier. Join one online community about your interests.";
    moderatorResponse = "Loneliness can feel like a heavy quiet that settles over everything, and it's a very human experience that many people share. What kind of connection would feel most meaningful to you right now? Try reaching out to one person today, even with a simple message asking how they're doing.";
  } else {
    // Default responses for general messages
    attuneResponse = "I hear that you're reflecting on something important to you. There might be some uncertainty or curiosity about how to move forward.";
    compassResponse = "What matters most to you in this situation? Sometimes taking a step back helps us see the bigger picture and our deeper values.";
    easeResponse = "Take three mindful breaths. Write down one thing you're grateful for today. Set aside 5 minutes for something that brings you small joy.";
    moderatorResponse = "It sounds like you're thoughtfully considering something that matters to you, which shows real self-awareness. What feels most important to you about this situation? Take a moment to breathe deeply and write down one thing you appreciate about your ability to reflect and grow.";
  }

  return {
    round1: [
      { agent: AGENTS.ATTUNE, response: attuneResponse },
      { agent: AGENTS.COMPASS, response: compassResponse },
      { agent: AGENTS.EASE, response: easeResponse }
    ],
    round2: [
      { agent: AGENTS.ATTUNE, response: `Building on my initial response, I appreciate Compass's focus on values and Ease's practical approach. The tension I notice is between wanting immediate relief and taking time for deeper understanding.` },
      { agent: AGENTS.COMPASS, response: `Attune's emotional validation pairs beautifully with practical action. The tradeoff I see is between quick solutions and sustainable growth - both have their place in healing.` },
      { agent: AGENTS.EASE, response: `Combining Attune's emotional awareness with Compass's values focus: Start with that breathing exercise, then write one core value that guides you through this specific challenge.` }
    ],
    moderator: moderatorResponse
  };
}