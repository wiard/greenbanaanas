'use client';

import React from 'react';
import { motion } from 'framer-motion';

export default function EconomicHealth({ economyData }) {
  const burnRate = ((economyData.totalBurned / economyData.totalSupply) * 100).toFixed(1);
  const health = burnRate < 10 ? 'HEALTHY' : burnRate < 20 ? 'BALANCED' : 'DEFLATIONARY';
  const healthColor = health === 'HEALTHY' ? '#00ff41' : health === 'BALANCED' ? '#ffd700' : '#ff0080';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{
        background: 'rgba(0, 0, 0, 0.5)',
        padding: '30px',
        borderRadius: '15px',
        border: `2px solid ${healthColor}`,
        gridColumn: 'span 2'
      }}
    >
      <h3 style={{ color: healthColor, fontSize: '24px', marginBottom: '20px' }}>
        🏥 ECONOMIC HEALTH
      </h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
        <HealthMetric label="Inflation Rate" value="0.67%/day" trend="↓" color="#00ff41" />
        <HealthMetric label="Burn Rate" value={`${burnRate}%`} trend="↑" color="#ff0080" />
        <HealthMetric label="Velocity" value="4.2 tx/hr" trend="→" color="#ffd700" />
      </div>

      <div style={{
        marginTop: '20px',
        padding: '15px',
        background: `${healthColor}20`,
        border: `1px solid ${healthColor}`,
        borderRadius: '10px',
        textAlign: 'center'
      }}>
        <span style={{ color: healthColor, fontSize: '18px', fontWeight: 'bold' }}>
          STATUS: {health}
        </span>
      </div>
    </motion.div>
  );
}

function HealthMetric({ label, value, trend, color }) {
  return (
    <div style={{
      background: 'rgba(0, 0, 0, 0.5)',
      padding: '15px',
      borderRadius: '10px',
      border: `1px solid ${color}40`
    }}>
      <div style={{ color: '#888', fontSize: '12px', marginBottom: '5px' }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ color, fontSize: '20px', fontWeight: 'bold' }}>{value}</span>
        <span style={{ fontSize: '24px' }}>{trend}</span>
      </div>
    </div>
  );
}
