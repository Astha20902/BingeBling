/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        onyx: '#0D0F14',
        slate: '#161922',
        gem: '#E11D48',
        amethyst: '#8B5CF6',
        gold: '#F59E0B',
        jade: '#10B981',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,255,255,0.04), 0 8px 30px rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
}
