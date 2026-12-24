import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0e141b",
        panel: "#17202b",
        line: "#2a3848",
        amber: { 400: "#f0b429" },
        ice: "#8fd0c6",
      },
      fontFamily: {
        sans: ["Segoe UI", "Avenir Next", "Trebuchet MS", "sans-serif"],
        mono: ["Cascadia Mono", "Consolas", "ui-monospace", "monospace"],
      },
      boxShadow: {
        sheet: "0 -16px 40px rgba(0, 0, 0, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
