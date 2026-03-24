/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'guitar-brown': '#8B4513',
        'steel-silver': '#C0C0C0',
        'forest-green': '#228B22',
        'practice-amber': '#F59E0B',
      }
    },
  },
  plugins: [],
}