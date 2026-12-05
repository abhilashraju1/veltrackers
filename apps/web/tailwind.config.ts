import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--vt-font-display)'],
        sans: ['var(--vt-font-sans)'],
        mono: ['var(--vt-font-mono)'],
      },
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
          900: '#0b1220',
        },
        surface: {
          primary: '#ffffff',
          secondary: '#f8fafc',
          subtle: '#f1f5f9',
          border: '#e2e8f0',
        },
        ink: {
          heading: '#0b1220',
          primary: '#1e293b',
          secondary: '#64748b',
        },
        accent: {
          500: '#f97316',
          600: '#ea580c',
        },
      },
    },
  },
  plugins: [],
};

export default config;
