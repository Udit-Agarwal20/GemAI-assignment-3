/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Neural Obsidian Design System — Dark Mode
        'synapse-bg': '#101311',
        'synapse-sidebar': '#151915',
        'synapse-surface': '#1C211D',
        'synapse-elevated': '#252C26',
        'synapse-border': '#343D34',
        'synapse-text': '#F0F1E9',
        'synapse-muted': '#A3AEA3',
        'synapse-accent': '#C7F58A',
        'synapse-teal': '#88BDA7',
        'synapse-amber': '#D3A66B',
        'synapse-error': '#E47777',
        // Light Mode
        'synapse-light-bg': '#F6F7F2',
        'synapse-light-surface': '#FFFFFF',
        'synapse-light-text': '#172019',
        'synapse-light-muted': '#626E62',
        'synapse-light-accent': '#416B31',
        'synapse-light-border': '#DFE4DC',
      },
      fontFamily: {
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        'display-2xl': ['4.5rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'display-xl': ['3.75rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'display-lg': ['3rem', { lineHeight: '1.15', letterSpacing: '-0.015em' }],
        'display-md': ['2.25rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'display-sm': ['1.875rem', { lineHeight: '1.25', letterSpacing: '-0.01em' }],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '72': '18rem',
        '84': '21rem',
        '96': '24rem',
      },
      borderRadius: {
        'synapse': '6px',
        'synapse-md': '8px',
        'synapse-lg': '12px',
      },
      boxShadow: {
        'synapse-sm': '0 1px 3px 0 rgba(0, 0, 0, 0.3)',
        'synapse': '0 4px 12px 0 rgba(0, 0, 0, 0.4)',
        'synapse-lg': '0 10px 30px 0 rgba(0, 0, 0, 0.5)',
        'synapse-accent': '0 0 0 1px #C7F58A33, 0 4px 12px rgba(199, 245, 138, 0.1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'fade-in-up': 'fadeInUp 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.25s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'thinking': 'thinking 1.4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          from: { opacity: '0', transform: 'translateX(12px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        thinking: {
          '0%, 80%, 100%': { transform: 'scale(0.8)', opacity: '0.5' },
          '40%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

