/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0a0a0c',
          card: '#16161a',
          red: '#e50914',
          accent: '#b81d24',
          yellow: '#f5c518',
        }
      }
    },
  },
  plugins: [],
}
