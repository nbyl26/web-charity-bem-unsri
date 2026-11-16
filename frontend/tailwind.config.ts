import type { Config } from "tailwindcss";

/**
 * Design system Sosmas Peduli — mengikuti Brand Kit resmi:
 *  - Warna   : Golden Amber #FFBD36, Deep Purple #3D0066, Deep Maroon #790000
 *  - Font    : Headline (display tebal) / Sub Headline (script) / Body (sans)
 *  - Ornamen : bintang songket piksel (lihat components/brand/Songket.tsx)
 */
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
          // Krem dari logo resmi (roda gigi) — dipakai sebagai latar hangat
          cream: {
            DEFAULT: "#FFF8EC",
            dark: "#F6EAD3",
          },
          ink: "#16001F",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "Arial Narrow", "sans-serif"],
        script: ["var(--font-script)", "cursive"],
        sans: [
          "var(--font-body)",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(22, 0, 31, 0.06)",
        cardHover: "6px 6px 0 0 #3D0066",
        cta: "4px 4px 0 0 #3D0066",
        block: "8px 8px 0 0 #FFBD36",
        blockPurple: "8px 8px 0 0 #3D0066",
      },
      letterSpacing: {
        poster: "0.02em",
      },
    },
  },
  plugins: [],
};

export default config;
