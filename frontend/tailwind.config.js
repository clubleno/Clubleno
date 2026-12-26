/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        leno: {
          red: '#E60000',
          redDark: '#B80000',
          black: '#0D0D0F',
          charcoal: '#17171B',
          surface: '#F7F7F8',
          border: '#E5E7EB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Oswald', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
