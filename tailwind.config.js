/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        doto: ['"Doto"', 'monospace'],
        gothic: ['"Special Gothic Expanded One"', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      colors: {
        bg: '#131313',
        surface: '#1c1c1c',
        'surface-2': '#242424',
        'orange-fire': '#dc5710',
        'red-deep': '#a21617',
        'cream': '#f3ebcf',
        'muted': '#636363',
        'text-primary': '#e8e8e8',
        'text-secondary': '#9a9a9a',
      },
      animation: {
        'blob': 'blob 8s ease-in-out infinite',
        'pulse-orb': 'pulseOrb 3s ease-in-out infinite',
        'spin-slow': 'spin 20s linear infinite',
      },
      keyframes: {
        blob: {
          '0%, 100%': { borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%', transform: 'scale(1) rotate(0deg)' },
          '25%': { borderRadius: '30% 60% 70% 40% / 50% 60% 30% 60%', transform: 'scale(1.05) rotate(5deg)' },
          '50%': { borderRadius: '50% 60% 30% 60% / 40% 70% 60% 30%', transform: 'scale(0.95) rotate(-5deg)' },
          '75%': { borderRadius: '40% 60% 60% 30% / 60% 40% 60% 50%', transform: 'scale(1.03) rotate(3deg)' },
        },
        pulseOrb: {
          '0%, 100%': { transform: 'scale(0.92)', opacity: '0.9' },
          '50%': { transform: 'scale(1.06)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
