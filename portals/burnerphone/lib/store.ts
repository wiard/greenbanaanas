import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Scenario {
  id: string;
  caller: string;
  hook: string;
  briefing: string;
  payment: number;
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
  timestamp: number;
  read: boolean;
  accepted?: boolean;
  completed?: boolean;
}

export interface Contact {
  number: string;
  name?: string;
  lastContact: number;
  relationship: 'ALLY' | 'RIVAL' | 'MENTOR' | 'UNKNOWN';
}

interface BurnerPhoneState {
  phoneNumber: string | null;
  scenarios: Scenario[];
  contacts: Contact[];
  currentChain: string;
  balance: number;
  
  // Actions
  setPhoneNumber: (number: string) => void;
  addScenario: (scenario: Scenario) => void;
  markScenarioRead: (id: string) => void;
  acceptScenario: (id: string) => void;
  completeScenario: (id: string) => void;
  addContact: (contact: Contact) => void;
  burnPhone: () => void;
  setChain: (chain: string) => void;
}

export const useBurnerPhone = create<BurnerPhoneState>()(
  persist(
    (set) => ({
      phoneNumber: null,
      scenarios: [],
      contacts: [],
      currentChain: 'cardano',
      balance: 0,
      
      setPhoneNumber: (number) => set({ phoneNumber: number }),
      
      addScenario: (scenario) => 
        set((state) => ({ 
          scenarios: [scenario, ...state.scenarios] 
        })),
      
      markScenarioRead: (id) =>
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === id ? { ...s, read: true } : s
          ),
        })),
      
      acceptScenario: (id) =>
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === id ? { ...s, accepted: true, read: true } : s
          ),
        })),
      
      completeScenario: (id) =>
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === id ? { ...s, completed: true } : s
          ),
        })),
      
      addContact: (contact) =>
        set((state) => ({
          contacts: [...state.contacts, contact],
        })),
      
      burnPhone: () =>
        set({
          phoneNumber: null,
          scenarios: [],
          contacts: [],
        }),
      
      setChain: (chain) => set({ currentChain: chain }),
    }),
    {
      name: 'burner-phone-storage',
    }
  )
);
