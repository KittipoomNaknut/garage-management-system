/** @type {import('tailwindcss').Config} */

// "Pit lane" palette — warm concrete neutrals, graphite chrome, one signal red for actions.
// gray / red are overridden on purpose so every existing utility in the pages picks up the theme.
const concrete = {
  50:  "#F7F7F5",
  100: "#EFEFEC",
  200: "#E2E2DD",
  300: "#CACAC4",
  400: "#85857F",   // darker than stock gray-400 so muted text stays readable (~3.8:1 on white)
  500: "#6B6B65",
  600: "#55554F",
  700: "#3F3F3B",
  800: "#292926",
  900: "#1B1B19",
  950: "#121211",
}

const signal = {
  50:  "#FDF3F2",
  100: "#FBE3E0",
  200: "#F5C4BE",
  300: "#EC978C",
  400: "#E0644F",
  500: "#D83F2C",
  600: "#CB2B1F",
  700: "#C42119",   // primary action — 5.6:1 with white text
  800: "#A21A14",
  900: "#82160F",
}

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        gray:  concrete,
        red:   signal,
        brand: signal,
        garage: {
          bg:      "#F2F2EF",
          surface: "#FFFFFF",
          border:  "#E2E2DD",
          muted:   "#6B6B65",
          text:    "#1B1B19",
          chrome:  "#161615",   // sidebar / mobile header
        },
        status: {
          inspect: "#5B6B7A",   // steel
          parts:   "#93600F",   // amber (darkened for 4.5:1 text)
          repair:  "#2456C5",   // ink blue
          pickup:  "#1E7F48",   // green flag
        },
      },
      fontFamily: {
        sans:    ["'IBM Plex Sans Thai'", "system-ui", "sans-serif"],
        display: ["'Bai Jamjuree'", "'IBM Plex Sans Thai'", "sans-serif"],
        mono:    ["'IBM Plex Mono'", "ui-monospace", "monospace"],
      },
      borderRadius: {
        // tighter corners read as engineered rather than bubbly
        lg:   "6px",
        xl:   "8px",
        "2xl": "10px",
        "3xl": "12px",
      },
      boxShadow: {
        card:  "0 1px 0 0 rgba(18,18,17,0.04)",
        lift:  "0 1px 2px rgba(18,18,17,0.06), 0 8px 24px -8px rgba(18,18,17,0.18)",
        brand: "0 1px 0 0 rgba(130,22,15,0.35)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      },
    },
  },
  plugins: [],
}
