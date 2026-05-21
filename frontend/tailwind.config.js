/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0f0e0c',
        surface: '#1a1814',
        accent: '#e8a838',
        'text-primary': '#f0ead6',
        'text-muted': '#8a7f6e',
        border: '#2e2b24',
      },
      fontFamily: {
        editorial: ['"Playfair Display"', 'serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
