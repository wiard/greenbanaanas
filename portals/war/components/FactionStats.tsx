'use client';

import { motion } from 'framer-motion';
import { FactionStats as FactionStatsType } from '@/lib/api';

interface FactionStatsProps {
  stats: FactionStatsType;
}

export default function FactionStats({ stats }: FactionStatsProps) {
  const blobWinRate = stats.blob.total_wins + stats.blob.total_losses > 0
    ? Math.round((stats.blob.total_wins / (stats.blob.total_wins + stats.blob.total_losses)) * 100)
    : 0;

  const arbWinRate = stats.arb.total_wins + stats.arb.total_losses > 0
    ? Math.round((stats.arb.total_wins / (stats.arb.total_wins + stats.arb.total_losses)) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-void-dark border-2 border-neutral-dark rounded-lg p-6"
    >
      <h2 className="text-xl font-display font-bold text-neutral-light mb-6">FACTION RECORDS</h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Blob Stats */}
        <div className="relative overflow-hidden rounded-lg border border-blob-primary/30 p-4">
          <div className="absolute inset-0 bg-blob-gradient opacity-50" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">🟢</span>
              <div>
                <h3 className="text-xl font-display font-bold text-blob-primary">BLOBS</h3>
                <p className="text-xs text-neutral-grey">Burner Phone Faction</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-3xl font-display font-bold text-blob-primary">{stats.blob.total_wins}</div>
                <div className="text-xs text-neutral-grey">Victories</div>
              </div>
              <div>
                <div className="text-3xl font-display font-bold text-neutral-grey">{stats.blob.total_losses}</div>
                <div className="text-xs text-neutral-grey">Defeats</div>
              </div>
              <div>
                <div className="text-3xl font-display font-bold text-blob-primary">{blobWinRate}%</div>
                <div className="text-xs text-neutral-grey">Win Rate</div>
              </div>
              <div>
                <div className="text-3xl font-display font-bold text-neutral-light">{stats.blob.territories_controlled}</div>
                <div className="text-xs text-neutral-grey">Territories</div>
              </div>
            </div>

            {stats.blob.current_win_streak > 0 && (
              <div className="mt-4 pt-4 border-t border-blob-primary/30">
                <span className="text-xs text-blob-primary">
                  🔥 {stats.blob.current_win_streak} win streak
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Arb Stats */}
        <div className="relative overflow-hidden rounded-lg border border-arb-primary/30 p-4">
          <div className="absolute inset-0 bg-arb-gradient opacity-50" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">🟠</span>
              <div>
                <h3 className="text-xl font-display font-bold text-arb-primary">ARBS</h3>
                <p className="text-xs text-neutral-grey">Common Phone Faction</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-3xl font-display font-bold text-arb-primary">{stats.arb.total_wins}</div>
                <div className="text-xs text-neutral-grey">Victories</div>
              </div>
              <div>
                <div className="text-3xl font-display font-bold text-neutral-grey">{stats.arb.total_losses}</div>
                <div className="text-xs text-neutral-grey">Defeats</div>
              </div>
              <div>
                <div className="text-3xl font-display font-bold text-arb-primary">{arbWinRate}%</div>
                <div className="text-xs text-neutral-grey">Win Rate</div>
              </div>
              <div>
                <div className="text-3xl font-display font-bold text-neutral-light">{stats.arb.territories_controlled}</div>
                <div className="text-xs text-neutral-grey">Territories</div>
              </div>
            </div>

            {stats.arb.current_win_streak > 0 && (
              <div className="mt-4 pt-4 border-t border-arb-primary/30">
                <span className="text-xs text-arb-primary">
                  🔥 {stats.arb.current_win_streak} win streak
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
