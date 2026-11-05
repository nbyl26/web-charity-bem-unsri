import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sosmas: {
          amber: {
            DEFAULT: "#FFBD36",
            light: "#FFE3A8",
            dark: "#E5A422",
            hover: "#F5B025",
          },
          purple: {
            DEFAULT: "#3D0066",
            light: "#6A00B3",
            dark: "#260040",
            deep: "#1E0033",
          },
          maroon: {
            DEFAULT: "#790000",
            light: "#A80000",
            dark: "#520000",
          },
        },
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(61, 0, 102, 0.08)",
        cardHover: "0 10px 30px -4px rgba(61, 0, 102, 0.15)",
        cta: "0 8px 24px -4px rgba(255, 189, 54, 0.4)",
      },
    },
  },
  plugins: [],
};

export default config;
