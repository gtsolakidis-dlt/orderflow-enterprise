import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // PPC/ΔΕΗ Brand-Inspired Palette
        // Not exact logo colors — adapted for UI harmony
        primary: {
          DEFAULT: "#0D8ECF",
          50: "#EBF7FF",
          100: "#D1EDFF",
          200: "#A8DBFF",
          300: "#6FC2F7",
          400: "#3BA8E8",
          500: "#0D8ECF",
          600: "#0A76B0",
          700: "#085E8E",
          800: "#064A70",
          900: "#043858",
        },
        accent: {
          DEFAULT: "#E8501E",
          50: "#FFF4F0",
          100: "#FFE5DB",
          200: "#FFCBB8",
          300: "#FFA88A",
          400: "#F07A4E",
          500: "#E8501E",
          600: "#C43F14",
          700: "#9E310F",
          800: "#7A260C",
          900: "#5C1D09",
        },
        navy: {
          DEFAULT: "#0A1628",
          50: "#E8EDF5",
          100: "#C8D2E0",
          200: "#9FAFC8",
          300: "#7088A8",
          400: "#4A6588",
          500: "#2C4468",
          600: "#1B2D4A",
          700: "#111F36",
          800: "#0A1628",
          900: "#050D18",
        },
        // Semantic Status Colors
        status: {
          success: "#10B981",
          "success-light": "#D1FAE5",
          warning: "#F59E0B",
          "warning-light": "#FEF3C7",
          error: "#EF4444",
          "error-light": "#FEE2E2",
          info: "#6366F1",
          "info-light": "#E0E7FF",
          pending: "#8B5CF6",
          "pending-light": "#EDE9FE",
        },
        // Surface / Background
        surface: {
          DEFAULT: "#FFFFFF",
          secondary: "#F8FAFC",
          tertiary: "#F1F5F9",
          border: "#E2E8F0",
          "dark": "#0A1628",
          "dark-secondary": "#111F36",
          "dark-tertiary": "#1B2D4A",
          "dark-border": "#2C4468",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      boxShadow: {
        "card": "0 1px 3px 0 rgba(0,0,0,0.05), 0 1px 2px -1px rgba(0,0,0,0.05)",
        "card-hover": "0 4px 12px -1px rgba(0,0,0,0.08), 0 2px 6px -2px rgba(0,0,0,0.05)",
        "sidebar": "4px 0 12px -2px rgba(10,22,40,0.08)",
        "glow-primary": "0 0 16px 0 rgba(13,142,207,0.25)",
        "glow-accent": "0 0 16px 0 rgba(232,80,30,0.25)",
        "glass": "0 8px 32px 0 rgba(10,22,40,0.12)",
      },
      animation: {
        "fade-in": "fadeIn 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
        "slide-in": "slideIn 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
        "pulse-dot": "pulseDot 2s infinite",
        "glow": "glowPulse 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-10px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        pulseDot: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 8px 0 rgba(13,142,207,0.15)" },
          "50%": { boxShadow: "0 0 20px 0 rgba(13,142,207,0.3)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
