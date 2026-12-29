import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#171717",
        paper: "#FBF7EE",
        surface: "#FFFDF8",
        muted: "#625D55",
        line: "#171717",
        hairline: "#E6E2D8",
        canvas: "#F7F5F1",
        accent: "#F47BB5",
        "accent-ink": "#9B2C6B",
        "accent-2": "#8CC9F5",
        highlight: "#F7D96B",
        success: "#2F6B38",
        danger: "#9B2C2C",
        focus: "#7BBCF0",
        pink: "#F47BB5",
        yellow: "#F7D96B",
        green: "#A9D7A2",
        purple: "#C7B2EF",
        navy: "#142D52",
        mist: "#F5F7FB",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Segoe UI", "sans-serif"],
        display: ["var(--font-display)", "Iowan Old Style", "serif"],
        resume: ["var(--font-resume)", "Georgia", "serif"],
      },
      borderRadius: {
        pill: "999px",
      },
      boxShadow: {
        hard: "3px 3px 0 #171717",
        "hard-lg": "5px 5px 0 #171717",
        soft: "0 18px 60px rgba(16, 24, 40, 0.08)",
        overlay: "0 8px 24px rgba(23, 23, 23, 0.08)",
      },
      spacing: {
        4.5: "1.125rem",
      },
      fontSize: {
        label: ["0.8125rem", { lineHeight: "1.15rem" }],
      },
    },
  },
  plugins: [],
};

export default config;
