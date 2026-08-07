/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}"
  ],
  theme: {
    extend: {
      colors: {
        pbc: {
          orange: '#f97316',
          dark: '#111827',
        }
      }
    }
  },
  plugins: [],
};
