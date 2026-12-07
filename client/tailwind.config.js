export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./admin/**/*.{js,ts,jsx,tsx,html}"
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          bg: '#FFFBF5',
          card: '#FFFFFF',
          raised: '#FFF3E6',
          ink: '#1F140E',
          secondary: '#5C4B40',
          muted: '#7A6557',
        },
        brand: {
          saffron: '#C2410C',
          saffronHover: '#9A3412',
          flame: '#EA580C',
          gold: '#F59E0B',
          goldSoft: '#FEF3C7',
          goldInk: '#92400E',
          basil: '#15803D',
          basilSoft: '#DCFCE7',
          basilInk: '#166534',
          green: '#15803D',
          lightGreen: '#166534',
          orange: '#C2410C',
          orangeText: '#9A3412',
          beige: '#FFFBF5',
          dark: '#1F140E',
        },
      },
      fontFamily: {
        sans: ['"Instrument Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      scale: {
        98: '0.98',
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        xs: '0 1px 2px rgba(31, 20, 14, 0.04)',
        sm: '0 2px 6px rgba(31, 20, 14, 0.06)',
        md: '0 6px 18px rgba(31, 20, 14, 0.07)',
        lg: '0 12px 30px rgba(31, 20, 14, 0.09)',
      },
      transitionTimingFunction: {
        ease: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        zoomIn: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 320ms cubic-bezier(0.22, 1, 0.36, 1) backwards',
        'fade-in': 'fadeIn 200ms cubic-bezier(0.22, 1, 0.36, 1) backwards',
        'zoom-in': 'zoomIn 200ms cubic-bezier(0.22, 1, 0.36, 1) backwards',
        'slide-up': 'slideUp 260ms cubic-bezier(0.22, 1, 0.36, 1) backwards',
      },
    },
  },
  plugins: [],
};
