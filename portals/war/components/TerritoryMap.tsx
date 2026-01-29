'use client';

import { motion } from 'framer-motion';
import { MapData, Territory } from '@/lib/api';

interface TerritoryMapProps {
  mapData: MapData;
}

const TERRITORY_ICONS: Record<string, string> = {
  the_park: '🌳',
  the_bank: '🏦',
  the_mint: '🏭',
  the_gazette: '📰',
  the_void_hub: '🌀',
  the_world: '🌍',
};

const TERRITORY_DESCRIPTIONS: Record<string, string> = {
  the_park: 'Predictions & Forecasts',
  the_bank: 'Trading & Finance',
  the_mint: 'Token Minting',
  the_gazette: 'Information Network',
  the_void_hub: 'Central Voting',
  the_world: 'Reality Control',
};

function TerritoryCard({ territory }: { territory: Territory }) {
  const getControlClass = () => {
    if (territory.contested) return 'contested';
    if (territory.controlled_by === 'blob') return 'blob-controlled';
    if (territory.controlled_by === 'arb') return 'arb-controlled';
    return '';
  };

  const getControlColor = () => {
    if (territory.contested) return 'text-neutral-grey';
    if (territory.controlled_by === 'blob') return 'text-blob-primary';
    if (territory.controlled_by === 'arb') return 'text-arb-primary';
    return 'text-neutral-grey';
  };

  const getControlLabel = () => {
    if (territory.contested) return '⚔️ CONTESTED';
    if (territory.controlled_by === 'blob') return '🟢 BLOB';
    if (territory.controlled_by === 'arb') return '🟠 ARB';
    if (territory.controlled_by === 'neutral') return '🔒 NEUTRAL';
    return 'UNKNOWN';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className={`territory-card border-2 rounded-lg p-4 bg-void-dark ${getControlClass()}`}
    >
      <div className="flex items-start justify-between mb-2">
        <span className="text-3xl">{TERRITORY_ICONS[territory.zone_name] || '📍'}</span>
        <span className={`text-xs font-mono ${getControlColor()}`}>
          {getControlLabel()}
        </span>
      </div>

      <h3 className="text-lg font-display font-bold text-neutral-light mb-1">
        {territory.display_name}
      </h3>

      <p className="text-xs text-neutral-grey mb-3">
        {TERRITORY_DESCRIPTIONS[territory.zone_name] || territory.description}
      </p>

      {territory.times_changed_hands > 0 && (
        <div className="text-[10px] text-neutral-dark">
          Changed hands {territory.times_changed_hands}x
        </div>
      )}
    </motion.div>
  );
}

export default function TerritoryMap({ mapData }: TerritoryMapProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-void-dark border-2 border-neutral-dark rounded-lg p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-display font-bold text-neutral-light">TERRITORY MAP</h2>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-blob-primary" />
            <span className="text-blob-primary">{mapData.summary.blob_controlled}</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-arb-primary" />
            <span className="text-arb-primary">{mapData.summary.arb_controlled}</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-neutral-grey" />
            <span className="text-neutral-grey">{mapData.summary.contested + mapData.summary.neutral}</span>
          </span>
        </div>
      </div>

      {/* Territory Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {mapData.territories.map((territory) => (
          <TerritoryCard key={territory.id} territory={territory} />
        ))}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-neutral-dark">
        <div className="flex flex-wrap justify-center gap-4 text-xs text-neutral-grey">
          <span>🟢 Blob Control</span>
          <span>🟠 Arb Control</span>
          <span>⚔️ Contested</span>
          <span>🔒 Neutral/Locked</span>
        </div>
      </div>
    </motion.div>
  );
}
