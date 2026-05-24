import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // civic operating-system slate — the control room before the city wakes
        ink: {
          950: "#070b15",
          900: "#0a0f1c",
          800: "#0f1626",
          700: "#172238",
          600: "#22304d",
          500: "#2e4061",
        },
        // signal blue — the live coordination grid, the network of service (PRIMARY)
        azure: {
          600: "#2b6fe6",
          500: "#4f93f5",
          400: "#7fb3ff",
          300: "#aecdff",
        },
        // flow cyan — infrastructure, water, logistics, the moving current (SECONDARY)
        teal: {
          600: "#19b6c9",
          500: "#36d2e0",
          400: "#73e4ec",
          300: "#a8f0f4",
        },
        // civic gold — the human, welfare, trust, legitimacy, the served (SPARSE EMPHASIS)
        amber: {
          600: "#d9a23e",
          500: "#f0bd5c",
          400: "#f6d189",
          300: "#fbe3b3",
        },
        // structural slate — institutions, marble, neutral framework
        silver: {
          600: "#6b7a99",
          500: "#8b9ab8",
          400: "#aeb9d2",
          300: "#d2d9ea",
        },
        // cool civic white on slate
        ghost: {
          50: "#f4f8ff",
          100: "#e4ebf7",
          200: "#c0cbe2",
          300: "#94a1bd",
          500: "#67738f",
          700: "#3a4459",
        },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "Georgia", "ui-serif", "serif"],
        sans: ['"Spectral"', "Georgia", "ui-serif", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
        zh: ['"Noto Sans SC"', "sans-serif"],
      },
      boxShadow: {
        marble: "inset 0 1px 0 rgba(127,179,255,0.08), 0 24px 60px -28px rgba(0,0,0,0.94)",
        glow: "0 0 40px -8px rgba(79,147,245,0.55)",
        glowteal: "0 0 36px -8px rgba(54,210,224,0.45)",
        glowamber: "0 0 34px -8px rgba(240,189,92,0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
