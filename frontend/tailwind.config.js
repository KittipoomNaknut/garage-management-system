/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#fff1f1",
          100: "#ffe0e0",
          500: "#f83232",
          600: "#e51414",
          700: "#c10d0d",
          800: "#a00f0f",
          900: "#841111",
        },
        garage: {
          bg:      "#f5f4f4",
          surface: "#ffffff",
          border:  "#ece8e8",
          muted:   "#9ca3af",
          text:    "#1a1a1a",
        }
      },
      fontFamily: {
        sans: ["'Sarabun'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        card:  "0 1px 4px 0 rgba(0,0,0,0.07), 0 0 0 1px rgba(0,0,0,0.04)",
        lift:  "0 4px 20px 0 rgba(0,0,0,0.10)",
        brand: "0 4px 14px 0 rgba(193,13,13,0.22)",
      }
    },
  },
  plugins: [],
}
