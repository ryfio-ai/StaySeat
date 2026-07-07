import type { Config } from 'tailwindcss'
const {
  default: flattenColorPalette,
} = require('tailwindcss/lib/util/flattenColorPalette')

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'ink-navy': 'var(--ink-navy)',
        paper: 'var(--paper)',
        marigold: 'var(--marigold)',
        'marigold-deep': 'var(--marigold-deep)',
        'stub-line': 'var(--stub-line)',
        'ink-60': 'var(--ink-60)',
        'ink-30': 'var(--ink-30)',
        hairline: 'var(--hairline)',
        
        // Primary brand override (for backwards compatibility)
        primary: {
          DEFAULT: 'var(--marigold)',
          foreground: 'white',
        },

        bed: {
          available: 'var(--bed-available)',
          occupied: 'var(--bed-occupied)',
          reserved: 'var(--bed-reserved)',
          maintenance: 'var(--bed-maintenance)',
          selected: 'var(--bed-selected)',
        },
        glass: {
          bg: 'var(--glass-bg)',
          border: 'var(--glass-border)',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)'], // Inter
        display: ['var(--font-display)'], // Archivo Black
        mono: ['var(--font-mono)'], // IBM Plex Mono
      },
      boxShadow: {
        ticket: '0 2px 8px rgba(18,23,59,0.08)',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.3s ease-out',
        aurora: 'aurora 60s linear infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        'slide-up': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
        aurora: {
          from: {
            backgroundPosition: '50% 50%, 50% 50%',
          },
          to: {
            backgroundPosition: '350% 50%, 350% 50%',
          },
        },
      },
    },
  },
  plugins: [addVariablesForColors],
}

// This plugin adds each Tailwind color as a global CSS variable, e.g. var(--gray-200).
function addVariablesForColors({ addBase, theme }: any) {
  let allColors = flattenColorPalette(theme('colors'))
  let newVars = Object.fromEntries(
    Object.entries(allColors).map(([key, val]) => [`--${key}`, val])
  )

  addBase({
    ':root': newVars,
  })
}

export default config
