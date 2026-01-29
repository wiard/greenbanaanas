'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import TensionMeter from '@/components/TensionMeter';
import TerritoryMap from '@/components/TerritoryMap';
import LiveStandings from '@/components/LiveStandings';
import ConflictCard from '@/components/ConflictCard';
import WarFeed from '@/components/WarFeed';
import FactionStats from '@/components/FactionStats';
import {
  fetchConflict,
  fetchTension,
  fetchMap,
  fetchLiveStandings,
  fetchFactionStats,
  fetchWarReports,
  ConflictData,
  TensionData,
  MapData,
  LiveStandings as LiveStandingsType,
  FactionStats as FactionStatsType,
  WarReport,
} from '@/lib/api';

export default function WarDashboard() {
  const [conflict, setConflict] = useState<ConflictData | null>(null);
  const [tension, setTension] = useState<TensionData | null>(null);
  const [mapData, setMapData] = useState<MapData | null>(null);
  const [standings, setStandings] = useState<LiveStandingsType | null>(null);
  const [factionStats, setFactionStats] = useState<FactionStatsType | null>(null);
  const [warReports, setWarReports] = useState<WarReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const loadData = async () => {
    const [conflictData, tensionData, mapResult, standingsData, statsData, reports] = await Promise.all([
      fetchConflict(),
      fetchTension(),
      fetchMap(),
      fetchLiveStandings(),
      fetchFactionStats(),
      fetchWarReports(5),
    ]);

    setConflict(conflictData);
    setTension(tensionData);
    setMapData(mapResult);
    setStandings(standingsData);
    setFactionStats(statsData);
    setWarReports(reports);
    setLastUpdate(new Date());
    setLoading(false);
  };

  useEffect(() => {
    loadData();

    // Refresh every 15 seconds
    const interval = setInterval(loadData, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="text-6xl mb-4 animate-pulse">⚔️</div>
          <h1 className="text-3xl font-display font-bold war-banner mb-2">CONNECTING TO WAR</h1>
          <p className="text-neutral-grey">Loading battlefield data...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-neutral-dark bg-void-dark/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-4xl">⚔️</span>
              <div>
                <h1 className="text-2xl font-display font-bold war-banner">WAR DASHBOARD</h1>
                <p className="text-xs text-neutral-grey">Greenbanaanas Conflict Tracker</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              {/* Live indicator */}
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 live-indicator" />
                <span className="text-xs text-neutral-grey">
                  Updated {lastUpdate.toLocaleTimeString()}
                </span>
              </div>

              {/* Quick links */}
              <div className="hidden md:flex items-center gap-4">
                <a
                  href="https://gazette.greenbanaanas.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-neutral-grey hover:text-neutral-light transition-colors"
                >
                  📰 Gazette
                </a>
                <a
                  href="https://burnerphone.greenbanaanas.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blob-primary hover:text-blob-dark transition-colors"
                >
                  🟢 Burner
                </a>
                <a
                  href="https://commonphone.greenbanaanas.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-arb-primary hover:text-arb-dark transition-colors"
                >
                  🟠 Common
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero - Active Conflict */}
        <section className="mb-8">
          {conflict && <ConflictCard conflict={conflict} />}
        </section>

        {/* Stats Row */}
        <section className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Live Standings */}
          <div>
            {standings && <LiveStandings standings={standings} />}
          </div>

          {/* Tension Meter */}
          <div>
            {tension && <TensionMeter tension={tension} />}
          </div>
        </section>

        {/* Territory Map */}
        <section className="mb-8">
          {mapData && <TerritoryMap mapData={mapData} />}
        </section>

        {/* Bottom Row */}
        <section className="grid lg:grid-cols-2 gap-6">
          {/* War Feed */}
          <div>
            <WarFeed reports={warReports} />
          </div>

          {/* Faction Stats */}
          <div>
            {factionStats && <FactionStats stats={factionStats} />}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-dark mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <p className="text-sm text-neutral-grey">
                The eternal conflict between <span className="text-blob-primary">Blobs</span> and <span className="text-arb-primary">Arbs</span>
              </p>
              <p className="text-xs text-neutral-dark mt-1">
                Choose your side. Complete missions. Shape reality.
              </p>
            </div>

            <div className="flex items-center gap-6">
              <a
                href="https://burnerphone.greenbanaanas.com"
                className="px-4 py-2 bg-blob-primary/20 border border-blob-primary text-blob-primary text-sm rounded hover:bg-blob-primary hover:text-void-black transition-all"
              >
                Join Blobs
              </a>
              <a
                href="https://commonphone.greenbanaanas.com"
                className="px-4 py-2 bg-arb-primary/20 border border-arb-primary text-arb-primary text-sm rounded hover:bg-arb-primary hover:text-void-black transition-all"
              >
                Join Arbs
              </a>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-neutral-dark text-center text-xs text-neutral-dark">
            <p>war.greenbanaanas.com | Live Conflict Tracker</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
