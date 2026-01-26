'use client';

import React from 'react';
import { motion } from 'framer-motion';

export default function TransactionFeed({ transactions = [] }) {
  const mockTxs = [
    { time: '2 min ago', type: 'race', action: 'Race won', amount: '+1000 $ECH', color: '#00ff41' },
    { time: '5 min ago', type: 'claim', action: 'Parcel claimed', amount: '-500 $ECH', color: '#ff0080' },
    { time: '8 min ago', type: 'phone', action: 'Phone minted', amount: '-500 $ECH', color: '#ff0080' },
  ];

  const txList = transactions.length > 0 ? transactions : mockTxs;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: 'rgba(0, 0, 0, 0.5)',
        padding: '30px',
        borderRadius: '15px',
        border: '2px solid #ffd700'
      }}
    >
      <h3 style={{ color: '#ffd700', fontSize: '24px', marginBottom: '20px' }}>
        📜 RECENT TRANSACTIONS
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {txList.map((tx, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '15px',
              background: 'rgba(0, 0, 0, 0.5)',
              borderRadius: '10px',
              border: `1px solid ${tx.color}40`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: `${tx.color}20`,
                border: `2px solid ${tx.color}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px'
              }}>
                {tx.type === 'race' ? '🏎️' : tx.type === 'claim' ? '🏗️' : '📱'}
              </div>
              <div>
                <div style={{ color: '#fff', fontSize: '16px' }}>{tx.action}</div>
                <div style={{ color: '#888', fontSize: '12px' }}>{tx.time}</div>
              </div>
            </div>
            <div style={{
              color: tx.color,
              fontSize: '18px',
              fontWeight: 'bold'
            }}>
              {tx.amount}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
