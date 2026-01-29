'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import PhoneScreen from '@/components/PhoneScreen';
import ScenarioCard from '@/components/ScenarioCard';
import WarTab from '@/components/WarTab';
import { useCommonPhone } from '@/lib/store';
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
  } = useCommonPhone();
  
  const [showBurnConfirm, setShowBurnConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState<'inbox' | 'war' | 'contacts' | 'history'>('inbox');
  
  const unreadCount = scenarios.filter((s) => !s.read).length;
  
  useEffect(() => {
    // Generate real scenarios via API with fallback to mock
    const interval = setInterval(async () => {
      if (Math.random() > 0.7) { // 30% chance every 10 seconds
        try {
          // Call actual API to generate scenario
          const response = await fetch('https://world.greenbanaanas.com/api/scenarios/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              phone: phoneNumber,
              playerId: 'player-' + Math.random().toString(36).substr(2, 9),
              scenarioType: ['combat', 'puzzle', 'exploration'][Math.floor(Math.random() * 3)]
            })
          });
          
          if (response.ok) {
            const data = await response.json();
            console.log('✅ Real scenario generated:', data);
            
            // Convert API scenario to commonphone format
            const riskLevel = data.scenario.difficulty >= 8 ? 'HIGH' : data.scenario.difficulty >= 5 ? 'MEDIUM' : 'LOW';
            const scenario = {
              id: data.scenario.id.toString(),
              caller: 'VOID-NETWORK',
              hook: data.scenario.title,
              briefing: data.scenario.description,
              payment: data.scenario.difficulty * 10,
              risk: riskLevel as 'LOW' | 'MEDIUM' | 'HIGH',
              timestamp: Date.now(),
              read: false
            };
            addScenario(scenario);
            playSound('notification');
            vibrate(200);
          } else {
            console.log('⚠️ API failed, using mock scenario');
            const newScenario = generateMockScenario();
            addScenario(newScenario);
            playSound('notification');
            vibrate(200);
          }
        } catch (error) {
          console.error('Failed to generate scenario:', error);
          // Fallback to mock on error
          const newScenario = generateMockScenario();
          addScenario(newScenario);
          playSound('notification');
          vibrate(200);
        }
      }
    }, 10000);
    
    return () => clearInterval(interval);
  }, [addScenario, phoneNumber]);
  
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
              className="flex-1 border-2 border-signal-grey text-signal-grey p-3 hover:border-neon-orange hover:text-neon-orange transition-all"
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
              onChange={(e) => setChain(e.target.value as any)}
              className="w-full bg-void-dark text-neon-orange border-2 border-signal-grey p-2 focus:border-neon-orange outline-none font-mono"
            >
              {Object.entries(chainInfo).map(([key, info]) => (
                <option key={key} value={key}>
                  {info.name} - {info.focus}
                </option>
              ))}
            </select>
            <div className="text-xs text-signal-grey mt-2">
              Network: {chainInfo[currentChain as keyof typeof chainInfo].name}
            </div>
          </div>

          {/* Navigation tabs */}
          <div className="flex border-2 border-signal-grey mb-6">
            {(['inbox', 'war', 'contacts', 'history'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 p-3 text-sm uppercase transition-all ${
                  activeTab === tab
                    ? 'bg-neon-orange text-void-dark'
                    : 'text-signal-grey hover:text-neon-orange'
                }`}
              >
                {tab}
                {tab === 'inbox' && unreadCount > 0 && (
                  <span className="ml-2 bg-warning-red text-white px-2 py-1 text-xs rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Content area */}
          <div className="space-y-4">
            {activeTab === 'inbox' && (
              <>
                {scenarios.length === 0 ? (
                  <div className="text-center text-signal-grey py-12">
                    <div className="text-4xl mb-4">📱</div>
                    <p className="text-sm">No scenarios yet.</p>
                    <p className="text-xs mt-2">The void will call when it&apos;s ready.</p>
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
              </>
            )}

            {activeTab === 'war' && (
              <WarTab phoneNumber={phoneNumber} />
            )}

            {activeTab === 'contacts' && (
              <div className="text-center text-signal-grey py-12">
                <div className="text-4xl mb-4">👤</div>
                <p className="text-sm">No contacts.</p>
                <p className="text-xs mt-2">Anonymous by design.</p>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="text-center text-signal-grey py-12">
                <div className="text-4xl mb-4">📜</div>
                <p className="text-sm">History encrypted.</p>
                <p className="text-xs mt-2">Your actions live on-chain only.</p>
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="mt-8 pt-6 border-t-2 border-signal-grey">
            <div className="text-xs text-signal-grey mb-3">QUICK ACTIONS:</div>
            <div className="grid grid-cols-2 gap-3">
              <button className="border-2 border-signal-grey text-signal-grey p-3 text-sm hover:border-neon-orange hover:text-neon-orange transition-all">
                📡 BROADCAST
              </button>
              <button className="border-2 border-signal-grey text-signal-grey p-3 text-sm hover:border-neon-orange hover:text-neon-orange transition-all">
                🔐 ENCRYPT
              </button>
            </div>
          </div>
        </>
      )}
    </PhoneScreen>
  );
}
