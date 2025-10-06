# Screenshot Descriptions for MindWeave UI Verification

## Screenshot 1: Signed-Out Welcome State
**What you should see:**
- Clean, modern layout with a subtle gradient background (slate-50 to blue-50)
- Header with "MindWeave" title on the left and "Sign In with Google" button on the right
- Centered welcome message with:
  - Large heading "Welcome to MindWeave" 
  - Descriptive text: "A reflective space for students to explore thoughts and feelings. Sign in to begin your conversation with our supportive agents."
  - Another "Sign In with Google" button below the text
- Maximum width container (~max-w-3xl) with generous spacing
- No chat interface visible - just the welcoming empty state

## Screenshot 2: Active Chat Interface (Signed In)
**What you should see:**
- Same header design but now showing user's profile image and "Sign Out" button on the right
- Chat timeline in the center with:
  - User message bubble on the right side with primary background color
  - Agent response bubble on the left with distinct visual treatment:
    - Subtle border and shadow
    - Accent border color (primary/20) 
    - Ring effect (ring-1 ring-primary/10) giving it a gentle glow
    - Card background with proper contrast
- Input area at the bottom:
  - White rounded container with border and shadow
  - Text input field with placeholder "What's on your mind?"
  - Send button with icon on the right
- Clean, spacious layout with proper visual hierarchy
- Background gradient consistent with welcome state
- Message content should be supportive, concise, and without emojis

**Expected message structure in agent response:**
- Short emotional validation/felt-summary
- One values-focused question
- One specific micro-action (actionable in ~2 minutes)
- Professional, warm tone without clinical language