'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import PhoneScreen from '@/components/PhoneScreen';
import ScenarioCard from '@/components/ScenarioCard';
import { useBurnerPhone } from '@/lib/store';
import { generateMockScenario, playSound, vibrate, chainInfo } from '@/lib/utils';

export default function PhonePage({ params }: { params: { number: string } }) {
  const router = useRouter();
  const { 
    phoneNumber, 
    scenarios, 
    addScenario, 
    burnPhone,
    currentChain,
    setChain,
  } = useBurnerPhone();
  
  const [showBurnConfirm, setShowBurnConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState<'inbox' | 'contacts' | 'history'>('inbox');
  
  const unreadCount = scenarios.filter((s) => !s.read).length;
  
  useEffect(() => {
    // Simulate receiving scenarios periodically
    const interval = setInterval(() => {
      if (Math.random() > 0.7) { // 30% chance every 10 seconds
        const newScenario = generateMockScenario();
        addScenario(newScenario);
        playSound('notification');
        vibrate(200);
      }
    }, 10000);
    
    return () => clearInterval(interval);
  }, [addScenario]);
  
  const handleBurn = () => {
    playSound('burn');
    vibrate([200, 100, 200, 100, 200]);
    burnPhone();
    setTimeout(() => {
      router.push('/');
    }, 1000);
  };
  
  const handleScenarioClick = (id: string) => {
    router.push(`/scenario/${id}`);
  };
  
  if (!phoneNumber) {
    router.push('/');
    return null;
  }
  
  return (
    <PhoneScreen
      phoneNumber={phoneNumber}
      signal={4}
      onBurn={() => setShowBurnConfirm(true)}
    >
      {showBurnConfirm ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="text-warning-red text-2xl mb-4 animate-pulse">
            ⚠️ BURN PHONE?
          </div>
          <p className="text-sm mb-6 text-signal-grey">
            This will permanently disconnect {phoneNumber}.
            All scenarios and contacts will be lost.
            Your memories remain on-chain.
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => setShowBurnConfirm(false)}
              className="flex-1 border-2 border-signal-grey text-signal-grey p-3 hover:border-neon-green hover:text-neon-green transition-all"
            >
              CANCEL
            </button>
            <button
              onClick={handleBurn}
              className="flex-1 border-2 border-warning-red bg-warning-red text-white p-3 hover:bg-transparent hover:text-warning-red transition-all"
            >
              BURN IT
            </button>
          </div>
        </motion.div>
      ) : (
        <>
          {/* Chain selector */}
          <div className="mb-6 border-2 border-signal-grey p-3">
            <div className="text-xs text-signal-grey mb-2">CURRENT RAIL:</div>
            <select
              value={currentChain}
              onChange={(e) => setChain(e.target.value)}
              className="w-full bg-void-dark border-2 border-signal-grey text-neon-green p-2 font-mono text-sm focus:border-neon-green outline-none"
            >
              {Object.entries(chainInfo).map(([key, info]) => (
                <option key={key} value={key}>
                  🌐 {info.name} ({info.focus})
                </option>
              ))}
            </select>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b-2 border-signal-grey">
            <button
              onClick={() => setActiveTab('inbox')}
              className={`pb-2 px-4 font-mono text-sm transition-all ${
                activeTab === 'inbox'
                  ? 'text-neon-green border-b-2 border-neon-green -mb-[2px]'
                  : 'text-signal-grey hover:text-neon-green'
              }`}
            >
              📬 INBOX {unreadCount > 0 && `(${unreadCount})`}
            </button>
            <button
              onClick={() => setActiveTab('contacts')}
              className={`pb-2 px-4 font-mono text-sm transition-all ${
                activeTab === 'contacts'
                  ? 'text-neon-green border-b-2 border-neon-green -mb-[2px]'
                  : 'text-signal-grey hover:text-neon-green'
              }`}
            >
              🤝 CONTACTS
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`pb-2 px-4 font-mono text-sm transition-all ${
                activeTab === 'history'
                  ? 'text-neon-green border-b-2 border-neon-green -mb-[2px]'
                  : 'text-signal-grey hover:text-neon-green'
              }`}
            >
              📜 HISTORY
            </button>
          </div>
          
          {/* Content */}
          <div className="max-h-[400px] overflow-y-auto pr-2">
            {activeTab === 'inbox' && (
              <div>
                {scenarios.length === 0 ? (
                  <div className="text-center text-signal-grey py-12">
                    <div className="text-4xl mb-2">📱</div>
                    <p className="text-sm">Waiting for incoming calls...</p>
                    <p className="text-xs mt-2">Scenarios will find you.</p>
                  </div>
                ) : (
                  scenarios.map((scenario) => (
                    <ScenarioCard
                      key={scenario.id}
                      scenario={scenario}
                      onClick={() => handleScenarioClick(scenario.id)}
                    />
                  ))
                )}
              </div>
            )}
            
            {activeTab === 'contacts' && (
              <div className="text-center text-signal-grey py-12">
                <div className="text-4xl mb-2">🤝</div>
                <p className="text-sm">No contacts yet.</p>
                <p className="text-xs mt-2">Complete scenarios to meet others.</p>
              </div>
            )}
            
            {activeTab === 'history' && (
              <div className="text-center text-signal-grey py-12">
                <div className="text-4xl mb-2">📜</div>
                <p className="text-sm">No history yet.</p>
                <p className="text-xs mt-2">Your journey is just beginning.</p>
              </div>
            )}
          </div>
          
          {/* Footer */}
          <div className="mt-6 pt-4 border-t-2 border-signal-grey text-xs text-signal-grey text-center">
            <p>Active on {chainInfo[currentChain as keyof typeof chainInfo].name} Rails</p>
            <p className="mt-1">Balance: 0 $GREENBANAANA</p>
          </div>
        </>
      )}
    </PhoneScreen>
  );
}
