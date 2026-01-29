import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Log activity to World Engine
const logActivity = async (phoneNumber: string | null, activityType: string, content?: string) => {
  try {
    await fetch('https://api.greenbanaanas.com/api/phone-activity/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone_number: phoneNumber,
        phone_type: 'common',
        activity_type: activityType,
        content: content
      })
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};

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

interface CommonPhoneState {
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

export const useCommonPhone = create<CommonPhoneState>()(
  persist(
    (set) => ({
      phoneNumber: null,
      scenarios: [],
      contacts: [],
      currentChain: 'cardano',
      balance: 0,
      
      setPhoneNumber: (number) => {
        set({ phoneNumber: number });
        logActivity(number, 'connected', 'joined the line');
      },

      addScenario: (scenario) =>
        set((state) => {
          logActivity(state.phoneNumber, 'scenario_received', scenario.hook);
          return { scenarios: [scenario, ...state.scenarios] };
        }),

      markScenarioRead: (id) =>
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === id ? { ...s, read: true } : s
          ),
        })),

      acceptScenario: (id) =>
        set((state) => {
          const scenario = state.scenarios.find(s => s.id === id);
          logActivity(state.phoneNumber, 'scenario_accepted', scenario?.caller);
          return {
            scenarios: state.scenarios.map((s) =>
              s.id === id ? { ...s, accepted: true, read: true } : s
            ),
          };
        }),

      completeScenario: (id) =>
        set((state) => {
          const scenario = state.scenarios.find(s => s.id === id);
          logActivity(state.phoneNumber, 'scenario_completed', scenario?.caller);
          return {
            scenarios: state.scenarios.map((s) =>
              s.id === id ? { ...s, completed: true } : s
            ),
          };
        }),

      addContact: (contact) =>
        set((state) => {
          logActivity(state.phoneNumber, 'contact_added', contact.name || contact.number);
          return { contacts: [...state.contacts, contact] };
        }),

      burnPhone: () => {
        set((state) => {
          logActivity(state.phoneNumber, 'phone_burned', 'left the line');
          return {
            phoneNumber: null,
            scenarios: [],
            contacts: [],
          };
        });
      },
      
      setChain: (chain) => set({ currentChain: chain }),
    }),
    {
      name: 'common-phone-storage',
    }
  )
);
