const CRISIS_KEYWORDS = [
  'suicide',
  'kill myself',
  'harm myself',
  'hurt myself',
  'end it',
  'no reason to live'
];

export function checkForCrisis(message: string): boolean {
  const lowerMessage = message.toLowerCase();
  return CRISIS_KEYWORDS.some(keyword => lowerMessage.includes(keyword));
}

export const SAFETY_CARD = `I'm concerned about what you're sharing. Your wellbeing matters, and there are people who want to help.

Please reach out to someone you trust - a friend, family member, counselor, or teacher. If you're in immediate crisis, contact emergency services or a crisis helpline.

TODO: Add campus-specific resources
TODO: Add regional crisis numbers
TODO: Add local mental health resources

You don't have to go through this alone.`;