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
          50: '#f0fdfa',  // Самый светлый (для фона тегов)
          100: '#ccfbf1',
          500: '#14b8a6', // Основной яркий (для иконок)
          600: '#0d9488', // Основной для кнопок и текста
          700: '#0f766e', // Темный для ховера (наведения)
        },
      },
    },
  },
  plugins: [],
}