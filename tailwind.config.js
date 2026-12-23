/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /* TiBen AI Academy brand: navy surfaces, teal accent */
        night: '#071527', deep: '#081A31', surface: '#0B1F3A', raised: '#132D52', edge: '#28466F',
        ink: '#F1F6FD', soft: '#C9D8EA', muted: '#9DB1CC',
        blue: '#5b93ff', cyan: '#38c6f4', teal: '#20C3AF', accent: '#20C3AF', violet: '#a585ff',
        good: '#2fc48d', warn: '#F5A623', bad: '#f56a80',
      },
      fontFamily: {
        display: ['Poppins', 'system-ui', 'sans-serif'],
        sans: ['"Figtree Variable"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'monospace'],
      },
      maxWidth: { read: '68ch' },
    },
  },
  plugins: [],
};
