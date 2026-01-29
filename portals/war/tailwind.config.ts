import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        void: {
          black: '#0a0a0f',
          dark: '#12121a',
          medium: '#1a1a24',
        },
        blob: {
          primary: '#00ff9f',
          dark: '#00cc7f',
          glow: '#00ff9f33',
        },
        arb: {
          primary: '#ff8800',
          dark: '#cc6600',
          glow: '#ff880033',
        },
        tension: {
          low: '#00ff9f',
          mid: '#ffff00',
          high: '#ff8800',
          critical: '#ff4444',
        },
        neutral: {
          white: '#ffffff',
          light: '#e0e0e0',
          grey: '#808080',
          dark: '#404047',
        },
        warning: {
          red: '#ff4d4d',
          yellow: '#ffcc00',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Courier New', 'monospace'],
        sans: ['Inter', 'sans-serif'],
        display: ['Orbitron', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'war-pulse': 'warPulse 1.5s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px currentColor, 0 0 10px currentColor' },
          '100%': { boxShadow: '0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        warPulse: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.7', transform: 'scale(1.02)' },
        },
      },
      backgroundImage: {
        'war-gradient': 'linear-gradient(135deg, #00ff9f15 0%, transparent 50%, #ff880015 100%)',
        'blob-gradient': 'linear-gradient(180deg, #00ff9f22 0%, transparent 100%)',
        'arb-gradient': 'linear-gradient(180deg, #ff880022 0%, transparent 100%)',
      },
    },
  },
  plugins: [],
};

export default config;
