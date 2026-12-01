/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'v12-teal': '#0D4E52',
        'v12-teal-dark': '#08363A',
        'v12-orange': '#F26A21',
        'v12-cream': '#E7D8C8',
        'v12-obsidian': '#0A0C0E',
        'v12-surface-1': '#121519',
        'v12-surface-2': '#181C22',
        'v12-ivory': '#F6F1E8',
        'v12-silver': '#B9BDC2',
      },
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
