import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        page: 'var(--bg-canvas)',
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        subtle: 'var(--bg-subtle)',
        line: 'var(--border-subtle)',
        'line-strong': 'var(--border-strong)',
        track: 'var(--bg-subtle)',
        ink: {
          DEFAULT: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        brand: {
          DEFAULT: 'var(--primary-500)',
          soft: 'var(--primary-50)',
          50: 'var(--primary-50)',
          100: 'var(--primary-100)',
          200: 'var(--primary-200)',
          300: 'var(--primary-300)',
          400: 'var(--primary-400)',
          500: 'var(--primary-500)',
          600: 'var(--primary-600)',
          700: 'var(--primary-700)',
          800: 'var(--primary-800)',
          900: 'var(--primary-900)',
        },
        success: {
          DEFAULT: 'var(--success-600)',
          soft: 'var(--success-50)',
          50: 'var(--success-50)',
          100: 'var(--success-100)',
          500: 'var(--success-500)',
          600: 'var(--success-600)',
          700: 'var(--success-700)',
        },
        warning: {
          DEFAULT: 'var(--warning-600)',
          soft: 'var(--warning-50)',
          50: 'var(--warning-50)',
          100: 'var(--warning-100)',
          500: 'var(--warning-500)',
          600: 'var(--warning-600)',
          700: 'var(--warning-700)',
        },
        danger: {
          DEFAULT: 'var(--error-600)',
          soft: 'var(--error-50)',
          50: 'var(--error-50)',
          100: 'var(--error-100)',
          500: 'var(--error-500)',
          600: 'var(--error-600)',
          700: 'var(--error-700)',
        },
        error: {
          DEFAULT: 'var(--error-600)',
          soft: 'var(--error-50)',
          50: 'var(--error-50)',
          100: 'var(--error-100)',
          500: 'var(--error-500)',
          600: 'var(--error-600)',
          700: 'var(--error-700)',
        },
        purple: 'var(--primary-400)',
        kpi: {
          sales: 'var(--kpi-sales)',
          received: 'var(--kpi-received)',
          outstanding: 'var(--kpi-outstanding)',
          overdue: 'var(--kpi-overdue)',
          due: 'var(--kpi-due)',
        },
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        lift: 'var(--shadow-lift)',
      },
      borderRadius: {
        card: 'var(--radius-lg)',
        md: 'var(--radius-md)',
        sm: 'var(--radius-sm)',
      },
      spacing: {
        'phi-1': 'var(--space-1)',
        'phi-2': 'var(--space-2)',
        'phi-3': 'var(--space-3)',
        'phi-4': 'var(--space-4)',
      },
      fontSize: {
        micro: ['0.8125rem', { lineHeight: '1.35', fontWeight: '600' }],
        figure: ['1.625rem', { lineHeight: '1.2', fontWeight: '700', letterSpacing: '-0.02em' }],
        hero: ['2.625rem', { lineHeight: '1.15', fontWeight: '700', letterSpacing: '-0.03em' }],
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      transitionDuration: {
        fast: '180ms',
        base: '280ms',
        slow: '600ms',
      },
      height: {
        toolbar: '68px',
      },
    },
  },
  plugins: [],
};

export default config;
