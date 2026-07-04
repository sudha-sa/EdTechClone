/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './index.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Dark theme
        'bg-primary': '#080818',
        'bg-secondary': '#0F0F2A',
        'card-dark': '#141430',
        'surface-dark': '#1A1A40',
        'border-dark': 'rgba(255,255,255,0.08)',
        // Accent colors
        'violet': '#7C3AED',
        'violet-light': '#A78BFA',
        'pink': '#DB2777',
        'gold': '#F59E0B',
        // Light theme
        'bg-light': '#F8FAFF',
        'bg-light-secondary': '#EEF2FF',
        'card-light': '#FFFFFF',
        'surface-light': '#F1F5F9',
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
};
