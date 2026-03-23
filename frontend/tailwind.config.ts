import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#101418',
        sand: '#f1eadf',
        rust: '#c56a3d',
        moss: '#7e8f5f',
      },
      boxShadow: {
        panel: '0 24px 80px rgba(0, 0, 0, 0.28)',
      },
      fontFamily: {
        display: ['Georgia', 'serif'],
        body: ['Trebuchet MS', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
