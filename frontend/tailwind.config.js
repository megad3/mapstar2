/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#10192B",
        "ink-light": "#1B2A45",
        paper: "#F6F3EC",
        gold: "#D9A441",
        "gold-light": "#EAC378",
        moss: "#5F7A61",
        slate: "#8B93A7",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        panel: "0 12px 40px -12px rgba(16, 25, 43, 0.25)",
      },
      keyframes: {
        dash: { to: { strokeDashoffset: -24 } },
        "rise-in": { from: { opacity: 0, transform: "translateY(8px)" }, to: { opacity: 1, transform: "translateY(0)" } },
      },
      animation: {
        dash: "dash 1.2s linear infinite",
        "rise-in": "rise-in 0.4s ease-out",
      },
    },
  },
  plugins: [],
};
