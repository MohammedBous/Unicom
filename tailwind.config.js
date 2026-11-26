/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./modules/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0fdf4",  // Soft mint white
          100: "#dcfce7", // Light sage green
          200: "#bbf7d0", // Light pastel green
          300: "#86efac", // Soft green
          400: "#4ade80", // Vibrant green accent
          500: "#22c55e", // Primary green
          600: "#16a34a", // Forest green
          700: "#15803d", // Deep forest green
          800: "#166534", // Dark pine green
          900: "#14532d", // Rich dark racing green
          950: "#052e16", // Deep midnight evergreen
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      spacing: {
        18: "4.5rem",
        22: "5.5rem",
      },
    },
  },
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/typography"),
  ],
};
