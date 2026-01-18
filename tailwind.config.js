const { plugin } = require("postcss")

module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1AD81A',
        'primary-dark': '#158c12',
        'primary-light': '#2ae825',
        'primary-50': '#1AD81A',
        'primary-100': '#1AD81A',
      },
       fontFamily: {
        'blue-winter': ['BlueWinter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}