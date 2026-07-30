/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        premium: {
          blue: '#1e3a8a',
          purple: '#581c87',
          gold: '#eab308',
          dark: '#0f172a',
          glass: 'rgba(255, 255, 255, 0.1)',
        }
      },
      backgroundImage: {
        'stadium': "url('/assets/stadium-bg.jpg')",
        'gaming-gradient': 'linear-gradient(135deg, #1e3a8a 0%, #581c87 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
