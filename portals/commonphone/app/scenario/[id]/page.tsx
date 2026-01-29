'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import PhoneScreen from '@/components/PhoneScreen';
import GlitchText from '@/components/GlitchText';
import { useCommonPhone } from '@/lib/store';
import { playSound, vibrate } from '@/lib/utils';

export default function ScenarioPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { scenarios, markScenarioRead, acceptScenario, completeScenario, phoneNumber } = useCommonPhone();
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [accepting, setAccepting] = useState(false);
  
  const scenario = scenarios.find((s) => s.id === params.id);
  
  useEffect(() => {
    if (scenario && !scenario.read) {
      markScenarioRead(params.id);
    }
    
    // Show LLM suggestion after 2 seconds
    const timer = setTimeout(() => {
      setShowSuggestion(true);
    }, 2000);
    
    return () => clearTimeout(timer);
  }, [scenario, params.id, markScenarioRead]);
  
  if (!scenario) {
    router.push(`/phone/${phoneNumber}`);
    return null;
  }
  
  const handleAccept = async () => {
    setAccepting(true);
    playSound('accept');
    vibrate([100, 50, 100]);
    
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    acceptScenario(params.id);
    
    // Simulate scenario completion
    setTimeout(() => {
      completeScenario(params.id);
      playSound('notification');
      vibrate(200);
    }, 5000);
    
    router.push(`/phone/${phoneNumber}`);
  };
  
  const handleDecline = () => {
    playSound('decline');
    router.push(`/phone/${phoneNumber}`);
  };
  
  const riskColors = {
    LOW: 'text-neon-blue',
    MEDIUM: 'text-neon-orange',
    HIGH: 'text-warning-red',
  };
  
  if (accepting) {
    return (
      <PhoneScreen showHeader={false}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="text-2xl mb-4 animate-glitch">
            CONNECTING...
          </div>
          <div className="flex justify-center gap-2 mb-4">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  opacity: [0.3, 1, 0.3],
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
                className="w-3 h-3 bg-neon-orange rounded-full"
              />
            ))}
          </div>
          <GlitchText
            text="Your Racer is accepting the scenario..."
            speed={30}
            className="text-sm"
          />
        </motion.div>
      </PhoneScreen>
    );
  }
  
  return (
    <PhoneScreen
      phoneNumber={phoneNumber!}
      signal={4}
    >
      <div className="space-y-4">
        <button
          onClick={() => router.push(`/phone/${phoneNumber}`)}
          className="text-sm text-signal-grey hover:text-neon-orange transition-colors"
        >
          ← BACK TO INBOX
        </button>
        
        <div className="border-2 border-neon-pink p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-neon-pink animate-pulse">📞</span>
            <span className="text-lg font-bold text-glow">
              {scenario.caller}
            </span>
          </div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <GlitchText
              text={scenario.briefing}
              speed={20}
              className="text-sm leading-relaxed mb-4"
            />
          </motion.div>
          
          <div className="flex justify-between items-center text-sm pt-3 border-t border-signal-grey">
            <div>
              <span className="text-signal-grey">Payment: </span>
              <span className="text-neon-orange font-bold">
                {scenario.payment} $GREENBANAANA
              </span>
            </div>
            <div>
              <span className="text-signal-grey">Risk: </span>
              <span className={`font-bold ${riskColors[scenario.risk]}`}>
                {scenario.risk}
              </span>
            </div>
          </div>
        </div>
        
        {showSuggestion && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="border-2 border-neon-blue/50 p-4 bg-neon-blue/5"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-neon-blue">🤖</span>
              <span className="text-sm font-bold text-neon-blue">
                YOUR RACER SUGGESTS:
              </span>
            </div>
            
            <p className="text-sm text-neon-orange/80 mb-3">
              {scenario.risk === 'HIGH'
                ? 'HIGH RISK but aligns with our racing profile. Proceed with caution. 73% confidence.'
                : scenario.risk === 'MEDIUM'
                ? 'MODERATE CHALLENGE. Our skills match requirements. 82% confidence.'
                : 'LOW RISK. Safe opportunity to build experience. 91% confidence.'}
            </p>
            
            <div className="text-xs text-signal-grey">
              <p>• Pattern match: {scenario.risk === 'HIGH' ? 'high_speed_racing' : 'standard_operations'}</p>
              <p>• Success probability: {scenario.risk === 'HIGH' ? '73%' : scenario.risk === 'MEDIUM' ? '82%' : '91%'}</p>
              <p>• Recommended: {scenario.risk === 'HIGH' ? 'ACCEPT WITH CAUTION' : 'ACCEPT'}</p>
            </div>
          </motion.div>
        )}
        
        <div className="flex gap-4">
          <button
            onClick={handleDecline}
            className="flex-1 border-2 border-signal-grey text-signal-grey p-3 hover:border-warning-red hover:text-warning-red transition-all font-bold"
          >
            DECLINE
          </button>
          <button
            onClick={handleAccept}
            className="flex-1 neon-button"
          >
            ACCEPT CALL
          </button>
        </div>
        
        <div className="text-xs text-center text-signal-grey pt-4 border-t border-signal-grey">
          <p>Accepting will trigger autonomous execution.</p>
          <p>Results recorded on-chain.</p>
        </div>
      </div>
    </PhoneScreen>
  );
}
