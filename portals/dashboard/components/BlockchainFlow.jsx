'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export default function BlockchainFlow({ economyData }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = 400;

    let particles = [];
    let animationId;

    // Create flowing particles
    class Particle {
      constructor(layer) {
        this.layer = layer;
        this.reset();
      }

      reset() {
        this.x = -20;
        this.y = 100 + (this.layer * 100);
        this.speed = 2 + Math.random() * 2;
        this.size = 3 + Math.random() * 3;
        this.opacity = 0.5 + Math.random() * 0.5;
      }

      update() {
        this.x += this.speed;
        if (this.x > canvas.width + 20) {
          this.reset();
        }
      }

      draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        
        const colors = ['#ffd700', '#00ff41', '#00d4ff', '#ff0080'];
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 2);
        gradient.addColorStop(0, colors[this.layer]);
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      }
    }

    // Initialize particles
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 15; j++) {
        particles.push(new Particle(i));
      }
    }

    // Animation loop
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      
      animationId = requestAnimationFrame(animate);
    }

    animate();

    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div style={{
      background: 'rgba(0, 0, 0, 0.5)',
      borderRadius: '20px',
      padding: '40px',
      border: '2px solid #ffd700',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <h2 style={{
        fontSize: '24px',
        color: '#ffd700',
        marginBottom: '30px',
        textAlign: 'center'
      }}>
        ⛓️ BLOCKCHAIN FLOW
      </h2>

      <canvas 
        ref={canvasRef}
        style={{ width: '100%', height: '400px', position: 'relative', zIndex: 1 }}
      />

      {/* Layer Labels */}
      <div style={{
        position: 'absolute',
        left: '40px',
        top: '100px',
        display: 'flex',
        flexDirection: 'column',
        gap: '80px',
        zIndex: 2
      }}>
        <LayerLabel 
          icon="₿" 
          name="BITCOIN" 
          desc="Physical Layer" 
          color="#ffd700"
          stat={`Block ${economyData.activeParcels} parcels`}
        />
        <LayerLabel 
          icon="⟠" 
          name="ETHEREUM" 
          desc="Ownership Layer" 
          color="#00ff41"
          stat="4 Contracts"
        />
        <LayerLabel 
          icon="🎮" 
          name="GAMES" 
          desc="Economy Layer" 
          color="#00d4ff"
          stat="3 Systems"
        />
        <LayerLabel 
          icon="💰" 
          name="$ECH" 
          desc="Currency" 
          color="#ff0080"
          stat={`${economyData.totalSupply.toLocaleString()} supply`}
        />
      </div>

      {/* Flow indicators */}
      <div style={{
        position: 'absolute',
        right: '40px',
        top: '100px',
        display: 'flex',
        flexDirection: 'column',
        gap: '80px',
        zIndex: 2
      }}>
        <FlowStat value="+4" label="Parcels" color="#ffd700" />
        <FlowStat value="+1000" label="$ECH Minted" color="#00ff41" />
        <FlowStat value="-1000" label="$ECH Burned" color="#ff0080" />
        <FlowStat value="0" label="Net Flow" color="#00d4ff" />
      </div>
    </div>
  );
}

function LayerLabel({ icon, name, desc, color, stat }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      style={{
        background: 'rgba(0, 0, 0, 0.8)',
        padding: '15px 20px',
        borderRadius: '10px',
        border: `2px solid ${color}`,
        minWidth: '200px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
        <span style={{ fontSize: '24px' }}>{icon}</span>
        <div>
          <div style={{ color, fontWeight: 'bold', fontSize: '16px' }}>{name}</div>
          <div style={{ color: '#888', fontSize: '12px' }}>{desc}</div>
        </div>
      </div>
      <div style={{ color: '#fff', fontSize: '14px', marginTop: '5px' }}>{stat}</div>
    </motion.div>
  );
}

function FlowStat({ value, label, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      style={{
        background: 'rgba(0, 0, 0, 0.8)',
        padding: '10px 15px',
        borderRadius: '10px',
        border: `2px solid ${color}`,
        textAlign: 'right'
      }}
    >
      <div style={{ color, fontSize: '20px', fontWeight: 'bold' }}>{value}</div>
      <div style={{ color: '#888', fontSize: '12px' }}>{label}</div>
    </motion.div>
  );
}
