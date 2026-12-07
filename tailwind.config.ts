import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#bb0f11', dark: '#990c0e', tint: '#fdf1f1' },
        ink: '#161617',
        muted: '#5c5c63',
        line: '#e4e4e7',
        soft: '#f7f7f8',
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      boxShadow: { tool: '0 1px 2px rgba(22,22,23,.05), 0 12px 32px -12px rgba(22,22,23,.18)' },
    },
  },
  plugins: [],
};
export default config;
