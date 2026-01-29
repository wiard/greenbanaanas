'use client';

import { motion } from 'framer-motion';
import { LiveStandings as LiveStandingsType } from '@/lib/api';

interface LiveStandingsProps {
  standings: LiveStandingsType;
}

export default function LiveStandings({ standings }: LiveStandingsProps) {
  if (!standings.active || !standings.conflict) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-void-dark border-2 border-neutral-dark rounded-lg p-6 text-center"
      >
        <div className="text-4xl mb-4">⏸️</div>
        <h3 className="text-xl font-display text-neutral-grey">NO ACTIVE CONFLICT</h3>
        <p className="text-sm text-neutral-dark mt-2">The next battle will begin soon...</p>
      </motion.div>
    );
  }

  const { blob, arb, total_participants, leading } = standings.standings;
  const blobPercent = blob.percentage;
  const arbPercent = arb.percentage;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-void-dark border-2 border-neutral-dark rounded-lg p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-display font-bold text-neutral-light">LIVE STANDINGS</h2>
          <p className="text-sm text-neutral-grey">{standings.conflict.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 live-indicator" />
          <span className="text-xs text-red-500 font-mono">LIVE</span>
        </div>
      </div>

      {/* Visual Bar */}
      <div className="relative h-16 rounded-lg overflow-hidden mb-6 border border-neutral-dark">
        {/* Blob side */}
        <motion.div
          initial={{ width: '50%' }}
          animate={{ width: `${blobPercent}%` }}
          transition={{ type: 'spring', damping: 20 }}
          className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-blob-primary to-blob-dark flex items-center justify-start pl-4"
        >
          {blobPercent >= 20 && (
            <div className="text-void-black font-display font-bold">
              <div className="text-2xl">{blobPercent}%</div>
              <div className="text-xs">BLOB</div>
            </div>
          )}
        </motion.div>

        {/* Arb side */}
        <motion.div
          initial={{ width: '50%' }}
          animate={{ width: `${arbPercent}%` }}
          transition={{ type: 'spring', damping: 20 }}
          className="absolute right-0 top-0 bottom-0 bg-gradient-to-l from-arb-primary to-arb-dark flex items-center justify-end pr-4"
        >
          {arbPercent >= 20 && (
            <div className="text-void-black font-display font-bold text-right">
              <div className="text-2xl">{arbPercent}%</div>
              <div className="text-xs">ARB</div>
            </div>
          )}
        </motion.div>

        {/* Center indicator */}
        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-white/50 z-10" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Blob Stats */}
        <div className="bg-blob-glow border border-blob-primary/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">🟢</span>
            <span className="text-blob-primary font-display font-bold">BLOBS</span>
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-grey">Completions</span>
              <span className="text-blob-primary font-mono">{blob.completions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-grey">Weighted Votes</span>
              <span className="text-blob-primary font-mono">{blob.weighted_votes}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-grey">Vote Weight</span>
              <span className="text-blob-primary font-mono">1.5x</span>
            </div>
          </div>
        </div>

        {/* Arb Stats */}
        <div className="bg-arb-glow border border-arb-primary/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">🟠</span>
            <span className="text-arb-primary font-display font-bold">ARBS</span>
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-grey">Completions</span>
              <span className="text-arb-primary font-mono">{arb.completions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-grey">Weighted Votes</span>
              <span className="text-arb-primary font-mono">{arb.weighted_votes}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-grey">Vote Weight</span>
              <span className="text-arb-primary font-mono">1.0x</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Stats */}
      <div className="flex items-center justify-between pt-4 border-t border-neutral-dark">
        <div className="text-sm">
          <span className="text-neutral-grey">Total Warriors: </span>
          <span className="text-neutral-light font-mono">{total_participants}</span>
        </div>
        <div className={`text-sm font-display font-bold ${
          leading === 'blob' ? 'text-blob-primary' :
          leading === 'arb' ? 'text-arb-primary' :
          'text-neutral-grey'
        }`}>
          {leading === 'tied' ? '⚖️ TIED' : `${leading.toUpperCase()} LEADING`}
        </div>
      </div>
    </motion.div>
  );
}
