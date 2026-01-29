# 📱 Common Phone - Greenbanaanas

Anonymous gateway to the void. Full React prototype for commonphone.greenbanaanas.com

## Features

✅ **Phone Generation** - Generate unique burner phone numbers  
✅ **Anonymous Login** - Access with your phone number  
✅ **Scenario Inbox** - Receive mysterious calls and missions  
✅ **LLM Suggestions** - AI-powered character recommendations  
✅ **Accept/Decline** - Make decisions on scenarios  
✅ **Phone Burning** - Discard identity and start fresh  
✅ **Cross-Chain Support** - Switch between blockchain rails  
✅ **Dark/Neon UI** - CRT screen effects and glitch animations  
✅ **Sound Effects** - Web Audio API for notifications  
✅ **Haptic Feedback** - Vibration on mobile devices  
✅ **Persistent State** - LocalStorage via Zustand  

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling with custom neon theme
- **Framer Motion** - Animations and transitions
- **Zustand** - Lightweight state management

## Quick Start

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Development

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
commonphone-app/
├── app/
│   ├── page.tsx                    # Landing page (generate/login)
│   ├── phone/[number]/page.tsx     # Phone interface (inbox)
│   ├── scenario/[id]/page.tsx      # Scenario detail page
│   ├── layout.tsx                  # Root layout
│   └── globals.css                 # Global styles
├── components/
│   ├── PhoneScreen.tsx             # CRT screen wrapper
│   ├── GlitchText.tsx              # Typewriter effect
│   └── ScenarioCard.tsx            # Inbox item
├── lib/
│   ├── store.ts                    # Zustand state management
│   └── utils.ts                    # Helper functions
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## Key Components

### PhoneScreen
Main wrapper with CRT effect, scanlines, and phone header display.

### GlitchText
Typewriter effect with glitch animations for text reveals.

### ScenarioCard
Inbox item showing scenario details, risk level, and payment.

## State Management

Using Zustand with localStorage persistence:

```typescript
interface State {
  phoneNumber: string | null;
  scenarios: Scenario[];
  contacts: Contact[];
  currentChain: string;
  balance: number;
}
```

## Features in Detail

### Phone Generation
```typescript
generatePhoneNumber() // Returns: "555-VOID-####"
```

### Scenario System
Scenarios arrive periodically (mock data):
- Unknown callers
- Mission briefings
- Risk levels (LOW/MEDIUM/HIGH)
- Payment amounts
- LLM character suggestions

### Phone Burning
- Confirms before deletion
- Clears all data except on-chain memories
- Redirects to landing page

### Cross-Chain Rails
Supports:
- Cardano (Performance)
- Ethereum (Heritage)
- Solana (Innovation)
- Sui (Efficiency)
- Bitcoin (Legacy)

## Customization

### Colors
Edit `tailwind.config.ts`:
```typescript
colors: {
  void: { black: '#0a0a0f', dark: '#12121a' },
  neon: { green: '#00ff9f', pink: '#ff6b9d', blue: '#4d9fff' },
  warning: { red: '#ff4d4d' },
}
```

### Scenarios
Add new mock scenarios in `lib/utils.ts`:
```typescript
const scenarios = [
  {
    caller: 'UNKNOWN',
    hook: 'Your hook here...',
    briefing: 'Full briefing...',
    payment: 75,
    risk: 'HIGH',
  },
];
```

## Next Steps

### Backend Integration
- Connect to real database (Supabase)
- WebSocket for live scenarios
- User authentication
- Wallet integration

### Additional Features
- Phone-to-phone messaging
- Contacts system
- History/archive view
- Achievement system
- Scenario authoring tools

## Deployment

### Vercel (Recommended)
```bash
npm run build
vercel --prod
```

### Custom VPS
```bash
npm run build
npm start
# Or use PM2:
pm2 start npm --name "commonphone" -- start
```

### Environment Variables
Create `.env.local`:
```
NEXT_PUBLIC_API_URL=https://api.greenbanaanas.com
NEXT_PUBLIC_WS_URL=wss://ws.greenbanaanas.com
```

## Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari (limited Web Audio support)
- Mobile browsers (iOS/Android)

## License

MIT - Greenbanaanas Team

## Contact

Built with 🍌 by the Greenbanaanas team

*"555-VOID-#### is calling. Will you answer?"*
