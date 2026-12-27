/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#FFF9EE',
          silk: '#FBF0D9',
          warm: '#F2E0BE',
          card: '#FFFCF5',
        },
        sandal: {
          DEFAULT: '#2A1610',
          soft: '#5A3A2E',
          muted: '#846355',
        },
        kumkum: {
          DEFAULT: '#8B1433',
          deep: '#5D0C22',
          rose: '#B4284B',
          blush: '#FADEE6',
        },
        gold: {
          antique: '#C9921D',
          bright: '#F0CA5E',
          muted: '#9A6F14',
          pale: '#FCEBB9',
        },
        turmeric: {
          DEFAULT: '#DF9416',
          soft: '#FDE8BE',
        },
        peacock: {
          DEFAULT: '#0F6169',
          light: '#1A848E',
          soft: '#D9F0F2',
        },
        leaf: {
          DEFAULT: '#1E5F3E',
          soft: '#DCEEE4',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        hand: ['"Caveat"', 'cursive'],
        ta: ['"Noto Serif Tamil"', '"Mukta Malar"', 'serif'],
        kn: ['"Noto Serif Kannada"', 'serif'],
        te: ['"Noto Serif Telugu"', 'serif'],
        hi: ['"Noto Serif Devanagari"', 'serif'],
        ml: ['"Noto Serif Malayalam"', 'serif'],
      },
      boxShadow: {
        royal: '0 10px 32px rgba(122, 24, 51, 0.10), 0 2px 8px rgba(198, 151, 46, 0.12)',
        'royal-lg': '0 18px 48px rgba(122, 24, 51, 0.16), 0 4px 16px rgba(198, 151, 46, 0.18)',
        gold: '0 8px 26px rgba(198, 151, 46, 0.24)',
        'gold-lg': '0 16px 40px rgba(198, 151, 46, 0.34)',
      },
    },
  },
  plugins: [],
};
