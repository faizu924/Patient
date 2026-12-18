/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        bloom: {
          teal: '#8AD3B9',
          tealDark: '#76C4A8',
          tealLight: '#F2FAF7',
          pink: '#E97EA4',
          pinkLight: '#FDF4F8',
          blue: '#6E9FEF',
          blueDark: '#598BE0',
        },
      },
    },
  },
  plugins: [],
};
