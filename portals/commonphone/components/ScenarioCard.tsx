'use client';

import { motion } from 'framer-motion';
import { Scenario } from '@/lib/store';
import { formatTimeAgo } from '@/lib/utils';

interface ScenarioCardProps {
  scenario: Scenario;
  onClick: () => void;
}

const riskColors = {
  LOW: 'text-neon-blue',
  MEDIUM: 'text-neon-orange',
  HIGH: 'text-warning-red',
};

const riskIcons = {
  LOW: '⚠️',
  MEDIUM: '⚠️⚠️',
  HIGH: '⚠️⚠️⚠️',
};

export default function ScenarioCard({ scenario, onClick }: ScenarioCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ scale: 1.02, x: 4 }}
      onClick={onClick}
      className={`
        border-2 p-4 cursor-pointer transition-all mb-3
        ${scenario.read 
          ? 'border-signal-grey opacity-70' 
          : 'border-neon-orange shadow-[0_0_20px_rgba(0,255,159,0.3)]'
        }
        ${scenario.completed && 'border-neon-blue'}
      `}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          {scenario.caller === 'UNKNOWN' ? (
            <span className="text-neon-pink animate-pulse">📞 UNKNOWN</span>
          ) : (
            <span className="text-neon-orange">📞 {scenario.caller}</span>
          )}
          {!scenario.read && (
            <span className="text-xs bg-warning-red text-white px-2 py-1 rounded animate-pulse-glow">
              NEW
            </span>
          )}
        </div>
        <span className="text-xs text-signal-grey">{formatTimeAgo(scenario.timestamp)}</span>
      </div>
      
      <p className="text-sm mb-2 text-neon-orange/80">
        "{scenario.hook}"
      </p>
      
      <div className="flex justify-between items-center text-xs">
        <span className="text-signal-grey">
          💰 {scenario.payment} $GREENBANAANA
        </span>
        <span className={riskColors[scenario.risk]}>
          {riskIcons[scenario.risk]} {scenario.risk}
        </span>
      </div>
      
      {scenario.completed && (
        <div className="mt-2 text-xs text-neon-blue border-t border-neon-blue/30 pt-2">
          ✓ COMPLETED
        </div>
      )}
      
      {scenario.accepted && !scenario.completed && (
        <div className="mt-2 text-xs text-neon-orange border-t border-neon-orange/30 pt-2">
          ⏳ IN PROGRESS
        </div>
      )}
    </motion.div>
  );
}
