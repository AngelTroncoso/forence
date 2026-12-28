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
        anime: {
          cyan: '#22d3ee',
          violet: '#a78bfa',
          amber: '#f59e0b',
          rose: '#f43f5e',
          emerald: '#10b981',
        },
      },
      boxShadow: {
        'anime-cyan': '4px 4px 0 rgba(34, 211, 238, 0.28)',
        'anime-violet': '4px 4px 0 rgba(167, 139, 250, 0.24)',
        'anime-amber': '4px 4px 0 rgba(245, 158, 11, 0.24)',
        'anime-rose': '4px 4px 0 rgba(244, 63, 94, 0.24)',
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
