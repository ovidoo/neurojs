import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  // Prefix all classes to avoid colliding with consumer app styles
  prefix: 'aiw-',
  theme: {
    extend: {
      colors: {
        primary: 'var(--aiw-color-primary, #4f46e5)',
        surface: 'var(--aiw-color-surface, #ffffff)',
      },
    },
  },
  plugins: [],
} satisfies Config;
