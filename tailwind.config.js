/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#667eea',
          secondary: '#764ba2',
          accent: '#FF6B00',
        },
        role: {
          content: { main: '#FF6B00', light: '#FFF7ED' },
          media: { main: '#8B5CF6', light: '#F5F3FF' },
          promoter: { main: '#3B82F6', light: '#EFF6FF' },
          business: { main: '#10B981', light: '#ECFDF5' },
          sales: { main: '#F59E0B', light: '#FFFBEB' },
          knowledge: { main: '#06B6D4', light: '#ECFEFF' },
        },
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'gradient': 'gradient 8s ease infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
    },
  },
  plugins: [],
}
