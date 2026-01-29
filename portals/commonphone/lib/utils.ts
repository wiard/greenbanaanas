import { Scenario } from './store';

export function generatePhoneNumber(): string {
  const suffix = Math.floor(Math.random() * 9000) + 1000;
  return `555-WAIT-${suffix}`;
}

export function playSound(type: 'generate' | 'notification' | 'accept' | 'decline' | 'burn') {
  // In a real app, you'd load actual audio files
  // For now, we'll just use the Web Audio API for simple beeps
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  switch (type) {
    case 'generate':
      oscillator.frequency.value = 800;
      gainNode.gain.value = 0.3;
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.1);
      break;
    case 'notification':
      oscillator.frequency.value = 600;
      gainNode.gain.value = 0.2;
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.05);
      break;
    case 'accept':
      oscillator.frequency.value = 880;
      gainNode.gain.value = 0.3;
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.15);
      break;
    case 'decline':
      oscillator.frequency.value = 200;
      gainNode.gain.value = 0.3;
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.15);
      break;
    case 'burn':
      oscillator.frequency.value = 100;
      gainNode.gain.value = 0.4;
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.3);
      break;
  }
}

export function vibrate(pattern: number | number[]) {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}

// Mock scenario generator
export function generateMockScenario(): Scenario {
  const scenarios = [
    {
      caller: 'UNKNOWN',
      hook: 'Fast driver needed. Downtown to Docks.',
      briefing: 'We have a time-sensitive package. High-speed transport required. 15 minute window. No questions asked.',
      payment: 75,
      risk: 'HIGH' as const,
    },
    {
      caller: 'UNKNOWN',
      hook: 'Testing new route optimization algorithm.',
      briefing: 'Engineer collective needs beta testers. Your efficiency profile matches our requirements. Contribute to the network.',
      payment: 50,
      risk: 'MEDIUM' as const,
    },
    {
      caller: '555-WAIT-7821',
      hook: 'Midnight efficiency challenge. Interested?',
      briefing: 'Racing through solar zones at night. Minimal traffic, maximum speed potential. Prize pool for top performers.',
      payment: 100,
      risk: 'MEDIUM' as const,
    },
    {
      caller: 'UNKNOWN',
      hook: 'Heritage vehicle restoration project.',
      briefing: 'Seeking drivers with appreciation for classic techniques. Limited slots. This could change your understanding of the craft.',
      payment: 60,
      risk: 'LOW' as const,
    },
    {
      caller: 'SYNDICATE_CONTACT',
      hook: 'Your skills have been noticed.',
      briefing: 'We have a proposition. High stakes, higher rewards. This is not for everyone. Are you ready to enter the deeper void?',
      payment: 150,
      risk: 'HIGH' as const,
    },
  ];
  
  const randomScenario = scenarios[Math.floor(Math.random() * scenarios.length)];
  
  return {
    id: `scenario-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    ...randomScenario,
    timestamp: Date.now(),
    read: false,
  };
}

export function formatTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export const chainInfo = {
  cardano: { name: 'Cardano', focus: 'Performance', color: '#ff8800' },
  ethereum: { name: 'Ethereum', focus: 'Heritage', color: '#627EEA' },
  solana: { name: 'Solana', focus: 'Innovation', color: '#14F195' },
  sui: { name: 'Sui', focus: 'Efficiency', color: '#4DA2FF' },
  bitcoin: { name: 'Bitcoin', focus: 'Legacy', color: '#F7931A' },
};
