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
          blue: '#253494',
          silver: '#999999',
          ink: '#111111',
          bg: '#F7F8FA',
        },
        status: {
          success: '#478765', // muted green for available/paid
          warning: '#d28e2c', // muted amber for reserved/pending
          danger: '#c24b4e',  // muted red for occupied/unpaid
          neutral: '#8b8b8b', // muted grey for maintenance/inactive
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}
