'use client';

import React from 'react';
import { motion } from 'framer-motion';

export default function LiveStats({ economyData }) {
  const stats = [
    { label: 'Total Supply', value: `${economyData.totalSupply.toLocaleString()} $ECH`, icon: '💰', color: '#ffd700' },
    { label: 'Total Burned', value: `${economyData.totalBurned.toLocaleString()} $ECH`, icon: '🔥', color: '#ff0080' },
    { label: 'Active Parcels', value: economyData.activeParcels, icon: '🏗️', color: '#00d4ff' },
    { label: 'Burner Phones', value: economyData.burnerPhones, icon: '📱', color: '#9d00ff' },
  ];

  return (
    <>
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.1 }}
          style={{
            background: 'rgba(0, 0, 0, 0.5)',
            padding: '30px',
            borderRadius: '15px',
            border: `2px solid ${stat.color}`,
            textAlign: 'center'
          }}
        >
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>{stat.icon}</div>
          <div style={{ color: stat.color, fontSize: '32px', fontWeight: 'bold', marginBottom: '5px' }}>
            {stat.value}
          </div>
          <div style={{ color: '#888', fontSize: '14px' }}>{stat.label}</div>
        </motion.div>
      ))}
    </>
  );
}
