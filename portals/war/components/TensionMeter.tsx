'use client';

import { motion } from 'framer-motion';
import { TensionData } from '@/lib/api';

interface TensionMeterProps {
  tension: TensionData;
}

export default function TensionMeter({ tension }: TensionMeterProps) {
  const getEraColor = () => {
    if (tension.level <= 25) return 'text-blob-primary';
    if (tension.level >= 75) return 'text-arb-primary';
    return 'text-neutral-light';
  };

  const getBarGradient = () => {
    if (tension.level <= 25) return 'from-blob-primary to-blob-dark';
    if (tension.level >= 75) return 'from-arb-dark to-arb-primary';
    return 'from-blob-primary via-yellow-500 to-arb-primary';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-void-dark border-2 border-neutral-dark rounded-lg p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-display font-bold text-neutral-light">WORLD TENSION</h2>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 live-indicator" />
          <span className="text-xs text-neutral-grey">LIVE</span>
        </div>
      </div>

      {/* Era Display */}
      <div className={`text-3xl font-display font-bold mb-2 ${getEraColor()}`}>
        {tension.era}
      </div>
      <p className="text-sm text-neutral-grey mb-6">{tension.description}</p>

      {/* Tension Bar */}
      <div className="relative mb-4">
        {/* Labels */}
        <div className="flex justify-between text-xs mb-2">
          <span className="text-blob-primary font-mono">BLOB DOMINANCE</span>
          <span className="text-arb-primary font-mono">ARB REVOLUTION</span>
        </div>

        {/* Bar container */}
        <div className="relative h-8 bg-void-black rounded-full border border-neutral-dark overflow-hidden">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-blob-primary/20 via-neutral-dark to-arb-primary/20" />

          {/* Tension indicator */}
          <motion.div
            initial={{ left: '50%' }}
            animate={{ left: `${tension.level}%` }}
            transition={{ type: 'spring', damping: 20 }}
            className="absolute top-0 bottom-0 w-1 bg-white shadow-lg shadow-white/50"
            style={{ transform: 'translateX(-50%)' }}
          />

          {/* Threshold markers */}
          <div className="absolute top-0 bottom-0 left-[25%] w-px bg-blob-primary/50" />
          <div className="absolute top-0 bottom-0 left-[50%] w-px bg-neutral-grey/50" />
          <div className="absolute top-0 bottom-0 left-[75%] w-px bg-arb-primary/50" />

          {/* Value display */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-display font-bold text-white drop-shadow-lg">
              {tension.level}%
            </span>
          </div>
        </div>

        {/* Threshold labels */}
        <div className="flex justify-between text-[10px] text-neutral-grey mt-1 px-1">
          <span>0%</span>
          <span className="text-blob-primary">Golden Age</span>
          <span>Balance</span>
          <span className="text-arb-primary">Revolution</span>
          <span>100%</span>
        </div>
      </div>

      {/* Effects */}
      {tension.effects && (
        <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-neutral-dark">
          <div>
            <div className="text-xs text-neutral-grey mb-1">BLOB STATUS</div>
            <div className={`text-sm font-mono ${tension.level <= 50 ? 'text-blob-primary' : 'text-neutral-grey'}`}>
              {tension.effects.burner_advantage || 'Normal'}
            </div>
          </div>
          <div>
            <div className="text-xs text-neutral-grey mb-1">ARB STATUS</div>
            <div className={`text-sm font-mono ${tension.level >= 50 ? 'text-arb-primary' : 'text-neutral-grey'}`}>
              {tension.effects.common_advantage || 'Normal'}
            </div>
          </div>
        </div>
      )}

      {/* Recent History */}
      {tension.history && tension.history.length > 0 && (
        <div className="mt-4 pt-4 border-t border-neutral-dark">
          <div className="text-xs text-neutral-grey mb-2">RECENT CHANGES</div>
          <div className="space-y-1">
            {tension.history.slice(0, 3).map((h, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <span className="text-neutral-grey truncate flex-1">{h.change_reason}</span>
                <span className={h.change_amount > 0 ? 'text-arb-primary' : 'text-blob-primary'}>
                  {h.change_amount > 0 ? '+' : ''}{h.change_amount}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
