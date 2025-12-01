import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./pages/**/*.{ts,tsx}"
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefcf8",
          100: "#d5f7ed",
          200: "#aeeedd",
          300: "#78dfc7",
          400: "#3fc5a8",
          500: "#1d9f86",
          600: "#157f6c",
          700: "#136557",
          800: "#125246",
          900: "#0e4239",
        }
      },
    },
  },
  plugins: [],
};

export default config;

