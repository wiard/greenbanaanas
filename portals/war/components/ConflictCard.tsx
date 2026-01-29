'use client';

import { motion } from 'framer-motion';
import { ConflictData } from '@/lib/api';

interface ConflictCardProps {
  conflict: ConflictData;
}

export default function ConflictCard({ conflict }: ConflictCardProps) {
  if (!conflict.active || !conflict.conflict) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-void-dark border-2 border-dashed border-neutral-dark rounded-lg p-8 text-center"
      >
        <div className="text-6xl mb-4">⚔️</div>
        <h3 className="text-2xl font-display text-neutral-grey mb-2">AWAITING CONFLICT</h3>
        <p className="text-neutral-dark">The next battle is being prepared...</p>
      </motion.div>
    );
  }

  const c = conflict.conflict;
  const startDate = new Date(c.week_start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const endDate = new Date(c.week_end).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  // Calculate time remaining
  const now = new Date();
  const end = new Date(c.week_end + 'T23:59:59Z');
  const msRemaining = end.getTime() - now.getTime();
  const hoursRemaining = Math.max(0, Math.floor(msRemaining / (1000 * 60 * 60)));
  const daysRemaining = Math.floor(hoursRemaining / 24);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative overflow-hidden bg-void-dark border-2 border-neutral-dark rounded-lg"
    >
      {/* Animated border glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-blob-primary/20 via-transparent to-arb-primary/20 animate-war-pulse" />

      <div className="relative p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-red-500 live-indicator" />
              <span className="text-xs text-red-500 font-mono uppercase">Active Conflict</span>
            </div>
            <h2 className="text-3xl font-display font-bold war-banner">{c.name}</h2>
          </div>
          <div className="text-right">
            <div className="text-xs text-neutral-grey">TIME REMAINING</div>
            <div className="text-2xl font-display font-bold text-warning-yellow">
              {daysRemaining > 0 ? `${daysRemaining}d ${hoursRemaining % 24}h` : `${hoursRemaining}h`}
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="text-neutral-grey mb-6">{c.description}</p>

        {/* Date Range */}
        <div className="flex items-center gap-4 mb-6 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-neutral-dark">📅</span>
            <span className="text-neutral-grey">{startDate} - {endDate}</span>
          </div>
          {c.territory_name && (
            <div className="flex items-center gap-2">
              <span className="text-neutral-dark">🏆</span>
              <span className="text-neutral-light">Prize: <span className="text-warning-yellow">{c.territory_name}</span></span>
            </div>
          )}
        </div>

        {/* Faction Scenarios */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Blob Scenario */}
          <div className="bg-blob-glow border border-blob-primary/30 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🟢</span>
              <span className="text-blob-primary font-display font-bold">BLOB MISSION</span>
            </div>
            <p className="text-sm text-neutral-grey mb-2">
              Burner Phone users are working to shift the balance of power...
            </p>
            <div className="text-xs text-neutral-dark">
              Vote weight: <span className="text-blob-primary">1.5x</span>
            </div>
          </div>

          {/* Arb Scenario */}
          <div className="bg-arb-glow border border-arb-primary/30 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🟠</span>
              <span className="text-arb-primary font-display font-bold">ARB MISSION</span>
            </div>
            <p className="text-sm text-neutral-grey mb-2">
              Common Phone users are rallying to defend their position...
            </p>
            <div className="text-xs text-neutral-dark">
              Vote weight: <span className="text-arb-primary">1.0x</span>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-6 pt-4 border-t border-neutral-dark text-center">
          <p className="text-sm text-neutral-grey mb-3">Choose your side and join the battle</p>
          <div className="flex gap-4 justify-center">
            <a
              href="https://burnerphone.greenbanaanas.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-2 bg-blob-primary text-void-black font-display font-bold rounded hover:bg-blob-dark transition-colors"
            >
              JOIN BLOBS
            </a>
            <a
              href="https://commonphone.greenbanaanas.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-2 bg-arb-primary text-void-black font-display font-bold rounded hover:bg-arb-dark transition-colors"
            >
              JOIN ARBS
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
