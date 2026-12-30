import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1B1916",
        "ink-2": "#45403A",
        paper: "#F4EFE6",
        "paper-2": "#EBE4D7",
        surface: "#FBF8F2",
        muted: "#6B645C",
        line: "#1B1916",
        hairline: "#D9D1C3",
        canvas: "#F4EFE6",
        accent: "#B4502F",
        "accent-ink": "#8E3D22",
        "accent-tint": "#F3E2D8",
        "accent-2": "#EBE4D7",
        highlight: "#EBE4D7",
        success: "#3F6B45",
        danger: "#9B2C2C",
        focus: "#8E3D22",
        pink: "#B4502F",
        yellow: "#EBE4D7",
        green: "#D7E4D4",
        purple: "#EBE4D7",
        navy: "#1B1916",
        mist: "#F4EFE6",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Segoe UI", "sans-serif"],
        display: ["var(--font-display)", "Times New Roman", "serif"],
        resume: ["var(--font-resume)", "Times New Roman", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        pill: "999px",
        sheet: "4px",
      },
      boxShadow: {
        hard: "none",
        "hard-lg": "none",
        plate: "10px 10px 0 #EBE4D7, 10px 10px 0 1px #D9D1C3",
        soft: "none",
        overlay: "0 8px 24px rgba(27, 25, 22, 0.08)",
      },
      spacing: {
        4.5: "1.125rem",
      },
      fontSize: {
        label: ["0.8125rem", { lineHeight: "1.15rem" }],
        folio: ["0.6875rem", { lineHeight: "1rem", letterSpacing: "0.14em" }],
      },
    },
  },
  plugins: [],
};

export default config;
