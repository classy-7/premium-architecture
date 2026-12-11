/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
      },
      colors: {
        surface: {
          950: '#05060c',
          900: '#0a0c16',
          850: '#0e1120',
          800: '#141830',
          700: '#1d2340',
          600: '#2a3154',
        },
        accent: {
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b7cf6',
          600: '#7561e8',
        },
        aurora: {
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#22d3ee',
        },
        ink: {
          50: '#f4f5fb',
          200: '#d5d8ea',
          400: '#9aa1c4',
          500: '#7a82a8',
          600: '#5a618a',
        },
      },
      boxShadow: {
        glow: '0 0 60px -12px rgba(139, 124, 246, 0.45)',
        card: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 20px 50px -20px rgba(0,0,0,0.6)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        shimmer: 'shimmer 2.4s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
    },
  },
  plugins: [],
};
