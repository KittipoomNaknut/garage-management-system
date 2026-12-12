/** @type {import('tailwindcss').Config} */

// Charcoal + one bright yellow. Yellow is for fills (with dark text), never for text on white.
const charcoal = {
  50:  "#F7F7F8",
  100: "#EFEFF1",
  200: "#E2E2E6",
  300: "#C9C9CF",
  400: "#8E8E96",
  500: "#6B6B73",
  600: "#55555C",
  700: "#3F3F45",
  800: "#2C2C31",
  900: "#202024",
  950: "#151518",
}

const yellow = {
  50:  "#FFF9E5",
  100: "#FFF1BF",
  200: "#FFE58A",
  300: "#FFD84D",
  400: "#FFC81F",   // primary fill — dark text on it (12:1)
  500: "#F5B800",
  600: "#D29C00",
  700: "#8F6A00",   // when yellow must be text on white (5.0:1)
  800: "#6B4F00",
  900: "#4A3700",
}

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        gray:  charcoal,
        brand: yellow,
        garage: {
          bg:      "#F4F4F6",
          surface: "#FFFFFF",
          border:  "#E2E2E6",
          muted:   "#6B6B73",
          text:    "#202024",
          chrome:  "#202024",
        },
        status: {
          inspect: "#64748B",
          parts:   "#C2410C",
          repair:  "#2563EB",
          pickup:  "#15803D",
        },
      },
      fontFamily: {
        sans:  ["'Prompt'", "system-ui", "sans-serif"],
        plate: ["'Bai Jamjuree'", "'Prompt'", "sans-serif"],
        mono:  ["'IBM Plex Mono'", "ui-monospace", "monospace"],
      },
      borderRadius: {
        lg:   "10px",
        xl:   "14px",
        "2xl": "20px",
        "3xl": "28px",
      },
      boxShadow: {
        card:  "0 1px 2px rgba(21,21,24,0.04), 0 4px 16px -6px rgba(21,21,24,0.08)",
        lift:  "0 2px 4px rgba(21,21,24,0.04), 0 18px 40px -12px rgba(21,21,24,0.22)",
        brand: "0 8px 20px -8px rgba(245,184,0,0.65)",
      },
      keyframes: {
        rise:  { from: { opacity: 0, transform: "translateY(12px)" }, to: { opacity: 1, transform: "none" } },
        toast: { from: { opacity: 0, transform: "translate(-50%, 16px)" }, to: { opacity: 1, transform: "translate(-50%, 0)" } },
      },
      animation: {
        rise:  "rise 500ms cubic-bezier(0.2,0.8,0.2,1) both",
        toast: "toast 300ms cubic-bezier(0.2,0.8,0.2,1) both",
      },
    },
  },
  plugins: [],
}
