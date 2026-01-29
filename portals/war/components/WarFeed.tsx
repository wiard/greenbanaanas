'use client';

import { motion } from 'framer-motion';
import { WarReport } from '@/lib/api';

interface WarFeedProps {
  reports: WarReport[];
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getTypeIcon(type: string): string {
  switch (type) {
    case 'conflict_result': return '⚔️';
    case 'era_change': return '🌟';
    case 'territory_update': return '🏴';
    case 'weekly_recap': return '📊';
    default: return '📰';
  }
}

function getTypeColor(type: string, perspective: string): string {
  if (perspective === 'blob') return 'border-l-blob-primary';
  if (perspective === 'arb') return 'border-l-arb-primary';
  return 'border-l-neutral-grey';
}

export default function WarFeed({ reports }: WarFeedProps) {
  if (reports.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-void-dark border-2 border-neutral-dark rounded-lg p-6"
      >
        <h2 className="text-xl font-display font-bold text-neutral-light mb-4">WAR REPORTS</h2>
        <div className="text-center py-8 text-neutral-grey">
          <div className="text-4xl mb-2">📰</div>
          <p>No war reports yet</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-void-dark border-2 border-neutral-dark rounded-lg p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-display font-bold text-neutral-light">WAR REPORTS</h2>
        <a
          href="https://gazette.greenbanaanas.com/war"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-neutral-grey hover:text-neutral-light transition-colors"
        >
          View All →
        </a>
      </div>

      {/* Feed */}
      <div className="space-y-3">
        {reports.map((report, index) => (
          <motion.div
            key={report.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`feed-item border-l-4 ${getTypeColor(report.type, report.perspective)} bg-void-medium rounded-r-lg p-4`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span>{getTypeIcon(report.type)}</span>
                  <span className="text-xs text-neutral-dark uppercase">{report.type.replace('_', ' ')}</span>
                </div>
                <h3 className="text-sm font-bold text-neutral-light mb-1">{report.headline}</h3>
                <p className="text-xs text-neutral-grey line-clamp-2">{report.summary}</p>
              </div>
              <div className="text-xs text-neutral-dark whitespace-nowrap">
                {formatTimeAgo(report.published_at)}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer Link */}
      <div className="mt-4 pt-4 border-t border-neutral-dark text-center">
        <a
          href="https://gazette.greenbanaanas.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-neutral-grey hover:text-neutral-light transition-colors"
        >
          <span>📰</span>
          <span>Read full coverage on The Gazette</span>
        </a>
      </div>
    </motion.div>
  );
}
