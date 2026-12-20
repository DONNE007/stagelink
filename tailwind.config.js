/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#0B6E5B', 50: '#E3F1ED', 100: '#CFE7E0', 600: '#0B6E5B', 700: '#095A4A', 800: '#074638' },
        ink: { DEFAULT: '#1E293B', 600: '#475569', 500: '#64748B', 400: '#94A3B8' },
        sun: { DEFAULT: '#F4B728', 50: '#FEF6E2' },
        line: '#E5E7EB',
        page: '#F7F8FA',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      boxShadow: { card: '0 1px 2px rgba(16,24,40,.04)' },
    },
  },
  plugins: [],
}
