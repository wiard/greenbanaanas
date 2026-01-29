'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import PhoneScreen from '@/components/PhoneScreen';
import GlitchText from '@/components/GlitchText';
import { useBurnerPhone } from '@/lib/store';
import { generatePhoneNumber, playSound, vibrate } from '@/lib/utils';

export default function Home() {
  const router = useRouter();
  const { phoneNumber, setPhoneNumber } = useBurnerPhone();
  const [generating, setGenerating] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loginNumber, setLoginNumber] = useState('');
  
  const handleGenerate = async () => {
    setGenerating(true);
    playSound('generate');
    vibrate([200, 100, 200]);
    
    // Simulate generation delay
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    const newNumber = generatePhoneNumber();
    setPhoneNumber(newNumber);
    playSound('notification');
    
    // Redirect to phone interface
    setTimeout(() => {
      router.push(`/phone/${newNumber}`);
    }, 1500);
  };
  
  const handleLogin = () => {
    if (loginNumber.length === 13) { // 555-VOID-####
      setPhoneNumber(loginNumber);
      router.push(`/phone/${loginNumber}`);
    }
  };
  
  if (phoneNumber && !showLogin) {
    return (
      <PhoneScreen showHeader={false}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="text-3xl mb-4 animate-glitch text-glow-strong">
            {phoneNumber}
          </div>
          <GlitchText
            text="Your line is now open."
            className="text-sm mb-6"
          />
          <button
            onClick={() => router.push(`/phone/${phoneNumber}`)}
            className="neon-button w-full mb-4"
          >
            ENTER THE VOID
          </button>
          <button
            onClick={() => setShowLogin(true)}
            className="text-xs text-signal-grey hover:text-neon-green transition-colors"
          >
            Use different number
          </button>
        </motion.div>
      </PhoneScreen>
    );
  }
  
  if (showLogin) {
    return (
      <PhoneScreen showHeader={false}>
        <div className="text-center">
          <h1 className="text-2xl mb-2 text-glow">BURNER PHONE LOGIN</h1>
          <p className="text-sm text-signal-grey mb-6">Enter your number:</p>
          
          <input
            type="text"
            value={loginNumber}
            onChange={(e) => setLoginNumber(e.target.value)}
            placeholder="555-VOID-####"
            maxLength={13}
            className="w-full bg-void-dark border-2 border-signal-grey text-neon-green p-3 mb-4 font-mono text-center focus:border-neon-green outline-none"
          />
          
          <button
            onClick={handleLogin}
            disabled={loginNumber.length !== 13}
            className="neon-button w-full mb-4"
          >
            ACCESS VOID
          </button>
          
          <button
            onClick={() => setShowLogin(false)}
            className="text-xs text-signal-grey hover:text-neon-green transition-colors"
          >
            ← Back
          </button>
        </div>
      </PhoneScreen>
    );
  }
  
  return (
    <PhoneScreen showHeader={false}>
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl mb-2 animate-glitch">
            <span className="inline-block" style={{ textShadow: 'none' }}>🌌</span>{' '}
            <span className="text-glow-strong">GREENBANAANAS</span>
          </h1>
          <p className="text-sm text-signal-grey">NETWORK</p>
        </motion.div>
        
        {!generating ? (
          <>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-sm mb-6 text-neon-green/80"
            >
              You need credentials to enter.
            </motion.p>
            
            <button
              onClick={handleGenerate}
              className="neon-button w-full mb-4"
            >
              GENERATE BURNER PHONE
            </button>
            
            <button
              onClick={() => setShowLogin(true)}
              className="text-xs text-signal-grey hover:text-neon-green transition-colors"
            >
              Already have a number?
            </button>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-8 text-xs text-signal-grey"
            >
              <p>⚠️ Warning: This number is temporary.</p>
              <p>It can be burned. All calls are anonymous.</p>
            </motion.div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <div className="text-2xl animate-glitch">
              GENERATING...
            </div>
            <div className="flex justify-center gap-2">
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
                  className="w-3 h-3 bg-neon-green rounded-full"
                />
              ))}
            </div>
            <GlitchText
              text="Establishing anonymous connection..."
              speed={30}
              className="text-sm"
            />
          </motion.div>
        )}
      </div>
    </PhoneScreen>
  );
}
