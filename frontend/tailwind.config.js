/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(109, 40, 217, 0.08), 0 1px 2px -1px rgba(109, 40, 217, 0.05)',
        'card-hover': '0 4px 12px 0 rgba(109, 40, 217, 0.15), 0 2px 4px -2px rgba(109, 40, 217, 0.08)',
        'glow': '0 0 20px rgba(124, 58, 237, 0.25)',
      },
      backgroundImage: {
        'gradient-hero': 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 50%, #F0F9FF 100%)',
        'gradient-card': 'linear-gradient(145deg, #ffffff 0%, #F5F3FF 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        }
      }
    },
  },
  plugins: [],
}
