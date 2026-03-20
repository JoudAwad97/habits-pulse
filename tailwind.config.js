/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        pulse: {
          primary: '#6C5CE7',
          'primary-dark': '#4834D4',
          success: '#00C48C',
          warning: '#FFB020',
          danger: '#FF4757',
          surface: {
            light: '#F8F9FA',
            dark: '#1A1A1A',
          },
          text: {
            primary: { light: '#1A1A2E', dark: '#F5F5F5' },
            secondary: { light: '#6B7280', dark: '#9CA3AF' },
          },
          border: { light: '#E5E7EB', dark: '#2D2D2D' },
        },
        habit: {
          purple: '#6C5CE7',
          blue: '#0984E3',
          green: '#00C48C',
          amber: '#FFB020',
          coral: '#FF6B6B',
          pink: '#E84393',
          teal: '#00CEC9',
          gray: '#636E72',
        },
      },
      fontFamily: {
        manrope: ['Manrope'],
        'manrope-bold': ['Manrope-Bold'],
        'manrope-semibold': ['Manrope-SemiBold'],
        inter: ['Inter'],
        'inter-medium': ['Inter-Medium'],
        'inter-semibold': ['Inter-SemiBold'],
      },
    },
  },
  plugins: [],
};
