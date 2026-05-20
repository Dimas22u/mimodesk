/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        desk: {
          50: "#f4f7f6",
          100: "#e5edeb",
          200: "#c6d8d3",
          300: "#94b6ad",
          400: "#5d8e80",
          500: "#3e7164",
          600: "#2e5a4f",
          700: "#264840",
          800: "#1f3a34",
          900: "#1a302b",
        },
        agent: {
          researcher: "#5b8def",
          writer: "#b35c2c",
          critic: "#c14a4a",
          reviser: "#3e7164",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
