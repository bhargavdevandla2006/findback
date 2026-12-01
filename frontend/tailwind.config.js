/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4fa',
          100: '#dce5f2',
          200: '#bccce6',
          300: '#8faad4',
          400: '#5b81bd',
          500: '#3961a3',
          600: '#294a86',
          700: '#213b6d',
          800: '#192d54',
          900: '#0f1d38',
          950: '#091224',
        },
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 10px -2px rgba(15, 29, 56, 0.06), 0 1px 3px -1px rgba(15, 29, 56, 0.04)',
        card: '0 8px 24px -6px rgba(15, 29, 56, 0.08), 0 2px 6px -2px rgba(15, 29, 56, 0.04)',
        elevated: '0 20px 45px -12px rgba(15, 29, 56, 0.16)',
      },
    },
  },
  plugins: [],
};
