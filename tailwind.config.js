/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: token('background'),
        surface: token('surface'),
        'surface-2': token('surface-2'),
        border: token('border'),
        foreground: token('foreground'),
        muted: token('muted'),
        subtle: token('subtle'),
        primary: {
          DEFAULT: token('primary'),
          foreground: token('primary-foreground'),
          soft: token('primary-soft'),
        },
        success: { DEFAULT: token('success'), soft: token('success-soft') },
        warning: { DEFAULT: token('warning'), soft: token('warning-soft') },
        danger: { DEFAULT: token('danger'), soft: token('danger-soft') },
        gold: token('gold'),
        series: {
          1: token('series-1'),
          2: token('series-2'),
          3: token('series-3'),
          4: token('series-4'),
          5: token('series-5'),
          6: token('series-6'),
          7: token('series-7'),
          8: token('series-8'),
        },
      },
      fontFamily: {
        sans: ['var(--font-serif)', 'Garamond', 'Georgia', 'serif'],
        display: ['var(--font-display)', '"Trajan Pro"', 'Georgia', 'serif'],
      },
      // Garamond tiene la altura de x baja: se sube un punto la escala pequeña
      fontSize: {
        xs: ['0.8125rem', { lineHeight: '1.15rem' }],
        sm: ['0.9375rem', { lineHeight: '1.35rem' }],
        base: ['1.0625rem', { lineHeight: '1.6rem' }],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(60 40 20 / 0.06), 0 2px 6px -2px rgb(60 40 20 / 0.08)',
        pop: '0 10px 30px -10px rgb(0 0 0 / 0.25)',
      },
    },
  },
  plugins: [],
}
