/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#FAF9F6',
          card: '#FFFFFF',
          muted: '#F3F2EC',
          border: '#E7E5DF',
        },
        charcoal: {
          DEFAULT: '#1F2933',
          light: '#4B5563',
          muted: '#6B7280',
          dark: '#111827',
        },
        accent: {
          DEFAULT: '#3B5B92',
          hover: '#314D7D',
          light: '#5376B5',
          surface: '#EEF3FA',
          subtle: '#E2EAF5',
        },
      },
      fontFamily: {
        sans: [
          '"Noto Sans JP"',
          '"BIZ UDPGothic"',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        japanese: [
          '"Noto Sans JP"',
          '"BIZ UDPGothic"',
          '"Hiragino Sans"',
          '"Yu Gothic"',
          'sans-serif',
        ],
      },
      boxShadow: {
        'soft': '0 2px 10px rgba(31, 41, 51, 0.04), 0 1px 3px rgba(31, 41, 51, 0.02)',
        'soft-md': '0 4px 16px rgba(31, 41, 51, 0.06), 0 2px 6px rgba(31, 41, 51, 0.03)',
        'soft-lg': '0 10px 25px rgba(31, 41, 51, 0.08), 0 4px 10px rgba(31, 41, 51, 0.04)',
      }
    },
  },
  plugins: [],
}
