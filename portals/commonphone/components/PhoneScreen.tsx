'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface PhoneScreenProps {
  children: ReactNode;
  showHeader?: boolean;
  phoneNumber?: string;
  signal?: number;
  onBurn?: () => void;
}

export default function PhoneScreen({
  children,
  showHeader = true,
  phoneNumber,
  signal = 4,
  onBurn,
}: PhoneScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="crt-screen w-full max-w-md p-6 relative overflow-hidden"
      >
        {showHeader && phoneNumber && (
          <div className="flex justify-between items-center mb-6 relative z-20">
            <div>
              <div className="text-xl font-bold text-glow tracking-wider">
                {phoneNumber}
              </div>
              <div className="flex gap-1 mt-2">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 h-3 rounded-sm ${
                      i < signal
                        ? 'bg-neon-orange shadow-[0_0_8px_#00ff9f]'
                        : 'bg-signal-grey'
                    }`}
                  />
                ))}
                <span className="text-xs ml-2 text-signal-grey">SIGNAL</span>
              </div>
            </div>
            
            {onBurn && (
              <button
                onClick={onBurn}
                className="text-xs px-3 py-1 border border-warning-red text-warning-red hover:bg-warning-red hover:text-void-black transition-all"
              >
                BURN
              </button>
            )}
          </div>
        )}
        
        <div className="relative z-20">
          {children}
        </div>
        
        {/* Glitch overlay - appears randomly */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 0, 0, 0.3, 0, 0, 0, 0, 0] }}
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute inset-0 bg-neon-orange mix-blend-overlay pointer-events-none z-0"
        />
      </motion.div>
    </div>
  );
}
