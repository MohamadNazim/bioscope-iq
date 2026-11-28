/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        sans: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        bioglass: {
          bg: '#050914',
          surface: 'rgba(13, 22, 41, 0.78)',
          elevated: '#0F1A30',
        },
        stream: {
          oncology: '#3B82F6',
          neurology: '#A855F7',
          cardiometabolic: '#14B8A6',
          immunology: '#F43F5E',
          rare: '#10B981',
        },
      },
    },
  },
  plugins: [],
};
