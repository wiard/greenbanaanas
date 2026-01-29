'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://world.greenbanaanas.com';

interface ConflictData {
  active: boolean;
  conflict?: {
    id: number;
    name: string;
    description: string;
    scenario_title: string;
    scenario_desc: string;
    objective: string;
    reward: string;
    territory_at_stake: string;
    territory_name: string;
    momentum: string;
    total_participants: number;
    burner_completions: number;
    common_completions: number;
  };
}

interface TensionData {
  level: number;
  era: string;
  description: string;
  visual: {
    bar: string;
    percentage: number;
  };
}

interface WarTabProps {
  phoneNumber: string;
}

export default function WarTab({ phoneNumber }: WarTabProps) {
  const [conflict, setConflict] = useState<ConflictData | null>(null);
  const [tension, setTension] = useState<TensionData | null>(null);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      // Fetch conflict status
      const conflictRes = await fetch(`${API_BASE}/api/phone-conflict/status?phone_type=burner&phone_number=${phoneNumber}`);
      if (conflictRes.ok) {
        const data = await conflictRes.json();
        setConflict({
          active: !!data.conflict,
          conflict: data.conflict ? {
            ...data.conflict,
            scenario_title: data.your_scenario?.title,
            scenario_desc: data.your_scenario?.description,
            objective: data.your_scenario?.objective,
            reward: data.your_scenario?.reward,
            burner_completions: 0,
            common_completions: 0,
            momentum: data.standings?.your_faction_ahead ? 'blob_leading' : 'arb_leading',
            total_participants: data.standings?.total_participants || 0,
          } : undefined
        });
        setHasCompleted(data.user_status?.has_completed || false);
      }

      // Fetch tension
      const tensionRes = await fetch(`${API_BASE}/api/world/tension`);
      if (tensionRes.ok) {
        const data = await tensionRes.json();
        setTension(data);
      }

      setLoading(false);
    } catch (err) {
      setError('Failed to connect to war network');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, [phoneNumber]);

  const handleComplete = async () => {
    if (hasCompleted || !conflict?.conflict) return;

    setCompleting(true);
    try {
      const res = await fetch(`${API_BASE}/api/phone-conflict/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone_number: phoneNumber,
          phone_type: 'burner'
        })
      });

      if (res.ok) {
        setHasCompleted(true);
        fetchData(); // Refresh standings
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to complete mission');
      }
    } catch (err) {
      setError('Network error');
    }
    setCompleting(false);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-2xl animate-pulse text-neon-green">CONNECTING TO WAR NETWORK...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-warning-red mb-4">⚠️ {error}</div>
        <button onClick={fetchData} className="text-neon-green hover:underline">
          RETRY CONNECTION
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tension Meter */}
      {tension && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-2 border-neon-green p-4"
        >
          <div className="text-xs text-signal-grey mb-2">WORLD TENSION</div>
          <div className="text-lg font-mono text-neon-green mb-2">{tension.era}</div>

          {/* Visual tension bar */}
          <div className="relative h-6 bg-void-dark border border-signal-grey mb-2">
            <div
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-neon-green to-neon-orange transition-all duration-500"
              style={{ width: `${tension.level}%` }}
            />
            <div className="absolute inset-0 flex items-center justify-between px-2 text-xs font-mono">
              <span className="text-neon-green">BLOB</span>
              <span className="text-white font-bold">{tension.level}%</span>
              <span className="text-neon-orange">ARB</span>
            </div>
          </div>

          <div className="text-xs text-signal-grey">{tension.description}</div>
        </motion.div>
      )}

      {/* Active Conflict */}
      {conflict?.active && conflict.conflict ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="border-2 border-neon-green p-4"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="text-xs text-signal-grey">ACTIVE CONFLICT</div>
            <div className="text-xs text-neon-green animate-pulse">● LIVE</div>
          </div>

          <h2 className="text-xl text-neon-green mb-2">{conflict.conflict.name}</h2>
          <p className="text-sm text-signal-grey mb-4">{conflict.conflict.description}</p>

          {/* Territory at stake */}
          {conflict.conflict.territory_name && (
            <div className="bg-void-dark border border-signal-grey p-3 mb-4">
              <div className="text-xs text-signal-grey">TERRITORY AT STAKE</div>
              <div className="text-neon-green font-bold">🏦 {conflict.conflict.territory_name}</div>
            </div>
          )}

          {/* Your Mission */}
          <div className="bg-neon-green/10 border border-neon-green p-4 mb-4">
            <div className="text-xs text-neon-green mb-2">🎯 YOUR MISSION (BLOB)</div>
            <h3 className="text-lg text-white mb-2">{conflict.conflict.scenario_title}</h3>
            <p className="text-sm text-signal-grey mb-3">{conflict.conflict.scenario_desc}</p>
            <div className="text-sm">
              <span className="text-signal-grey">Objective: </span>
              <span className="text-neon-green">{conflict.conflict.objective}</span>
            </div>
            <div className="text-sm mt-1">
              <span className="text-signal-grey">Reward: </span>
              <span className="text-neon-green">{conflict.conflict.reward}</span>
            </div>
          </div>

          {/* Live Standings */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center p-3 border border-neon-green">
              <div className="text-2xl text-neon-green">🟢</div>
              <div className="text-xs text-signal-grey">BLOBS</div>
              <div className="text-lg text-neon-green font-bold">
                {conflict.conflict.momentum === 'blob_leading' ? 'LEADING' : 'TRAILING'}
              </div>
            </div>
            <div className="text-center p-3 border border-signal-grey">
              <div className="text-2xl">🟠</div>
              <div className="text-xs text-signal-grey">ARBS</div>
              <div className="text-lg text-neon-orange font-bold">
                {conflict.conflict.momentum === 'arb_leading' ? 'LEADING' : 'TRAILING'}
              </div>
            </div>
          </div>

          <div className="text-center text-xs text-signal-grey mb-4">
            {conflict.conflict.total_participants} warriors have joined the battle
          </div>

          {/* Complete Mission Button */}
          {hasCompleted ? (
            <div className="text-center p-4 border-2 border-neon-green bg-neon-green/20">
              <div className="text-neon-green text-lg">✓ MISSION COMPLETE</div>
              <div className="text-xs text-signal-grey mt-1">Your vote has been cast for the Blobs</div>
            </div>
          ) : (
            <button
              onClick={handleComplete}
              disabled={completing}
              className="w-full p-4 bg-neon-green text-void-dark font-bold text-lg hover:bg-neon-green/80 transition-all disabled:opacity-50"
            >
              {completing ? 'COMPLETING...' : '⚔️ COMPLETE MISSION'}
            </button>
          )}
        </motion.div>
      ) : (
        <div className="text-center py-12 border-2 border-signal-grey">
          <div className="text-4xl mb-4">⚔️</div>
          <div className="text-xl text-signal-grey mb-2">NO ACTIVE CONFLICT</div>
          <div className="text-sm text-signal-grey">
            The next battle will begin soon.<br/>
            Stay vigilant, Blob.
          </div>
        </div>
      )}

      {/* Faction Badge */}
      <div className="text-center p-4 border-2 border-neon-green bg-neon-green/10">
        <div className="text-xs text-signal-grey mb-1">YOUR FACTION</div>
        <div className="text-2xl">🟢</div>
        <div className="text-neon-green font-bold">BLOB</div>
        <div className="text-xs text-signal-grey mt-1">Information is power</div>
      </div>
    </div>
  );
}
