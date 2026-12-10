/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Lato', 'sans-serif'],
        display: ['Red Hat Text', 'sans-serif'],
        mono: ['Red Hat Mono', 'monospace'],
      },
      colors: {
        finora: {
          bg: '#F3F6F1',
          card: '#FAFCF8',
          cardHover: '#DCE5D9',
          sidebar: '#E5EDE3',
          sage: '#DCE5D9',
          border: '#DFE5DC',
          borderGlow: '#A0B5A0',
          cyan: '#385B46',
          cyanGlow: '#2C4938',
          indigo: '#668F70',
          violet: '#788C72',
          amber: '#C7B99A',
          emerald: '#668F70',
          rose: '#C47D68',
          textMuted: '#5A655C',
          textLight: '#29352D',
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'cyber-grid': 'linear-gradient(to right, rgba(56,91,70,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,91,70,0.04) 1px, transparent 1px)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 20s linear infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', filter: 'blur(20px)' },
          '50%': { opacity: '0.8', filter: 'blur(30px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
};
