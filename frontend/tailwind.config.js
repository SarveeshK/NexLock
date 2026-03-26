/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        apple: {
          bg: '#F5F5F7',
          white: '#FFFFFF',
          text: '#1D1D1F',
          secondary: '#6E6E73',
          tertiary: '#AEAEB2',
          separator: '#E5E5EA',
          blue: '#0071E3',
          'blue-light': '#E8F1FB',
          'blue-hover': '#0077ED',
          green: '#34C759',
          'green-light': '#E8F8EC',
          red: '#FF3B30',
          'red-light': '#FFECEB',
          orange: '#FF9500',
          'orange-light': '#FFF3E0',
          gray1: '#8E8E93',
          gray2: '#AEAEB2',
          gray3: '#C7C7CC',
          gray4: '#D1D1D6',
          gray5: '#E5E5EA',
          gray6: '#F2F2F7',
        },
      },
      borderRadius: {
        'apple-sm': '8px',
        'apple': '12px',
        'apple-md': '16px',
        'apple-lg': '20px',
        'apple-xl': '28px',
        'apple-2xl': '36px',
      },
      boxShadow: {
        'apple-sm': '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        'apple': '0 2px 8px rgba(0,0,0,0.08), 0 0 1px rgba(0,0,0,0.04)',
        'apple-md': '0 4px 16px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.04)',
        'apple-lg': '0 8px 30px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)',
        'apple-blue': '0 4px 16px rgba(0,113,227,0.35)',
        'apple-green': '0 4px 16px rgba(52,199,89,0.35)',
        'apple-red': '0 4px 16px rgba(255,59,48,0.35)',
      },
      backdropBlur: {
        'apple': '20px',
        'apple-xl': '40px',
      },
      animation: {
        'spring-in': 'springIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'fade-up': 'fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        springIn: { from: { opacity: 0, transform: 'scale(0.92)' }, to: { opacity: 1, transform: 'scale(1)' } },
        fadeUp: { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        pulseSoft: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.6 } },
      },
    },
  },
  plugins: [],
}
