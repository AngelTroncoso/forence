import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        soc: {
          bg: '#060a10',
          panel: '#0b121c',
          panelAlt: '#0f1826',
          border: '#1b2838',
          borderStrong: '#273a52',
          text: '#e2ebf5',
          muted: '#7d93ad',
          cyan: '#22d3ee',
          amber: '#f59e0b',
          red: '#ef4444',
          green: '#10b981',
          violet: '#a78bfa',
        },
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'monospace'],
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
