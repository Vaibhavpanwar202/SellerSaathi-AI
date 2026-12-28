import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#f4f2ff", 100: "#e9e5ff", 500: "#7057e8", 600: "#6045d6", 700: "#5037b8", 900: "#251b5b" },
        ink: "#17152b"
      },
      boxShadow: { soft: "0 18px 60px rgba(38, 25, 91, 0.10)" }
    },
  },
  plugins: [],
};
export default config;
