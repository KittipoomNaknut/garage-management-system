/** @type {import('tailwindcss').Config} */

// "Ivory & Ink" — the palette of a coachbuilder's brochure:
// ivory paper, ink-black type, bronze/champagne for detail, oxblood only for warnings.
// gray / red / brand are overridden on purpose so every existing utility in the pages picks up the theme.
const stone = {
  50:  "#FAF8F4",
  100: "#F3EFE7",
  200: "#E6E0D4",
  300: "#CFC7B8",
  400: "#8C8476",   // icons & large text only (3.6:1 on surface)
  500: "#6E675B",
  600: "#57514A",
  700: "#403B35",
  800: "#2A2622",
  900: "#1A1714",
  950: "#11100E",
}

const bronze = {
  50:  "#FBF7EE",
  100: "#F4EBD6",
  200: "#E8D6AE",
  300: "#D8BC82",
  400: "#C6A15C",   // champagne — on ink only
  500: "#B08A45",
  600: "#977437",
  700: "#7D5F2C",   // bronze — text / fills with white (5.9:1)
  800: "#634B24",
  900: "#4B391C",
}

const oxblood = {
  50:  "#FBF1EF",
  100: "#F5DEDA",
  200: "#EBBBB3",
  300: "#DB8F84",
  400: "#C8655A",
  500: "#B2453B",
  600: "#9C3229",
  700: "#852820",
  800: "#6C211B",
  900: "#561C17",
}

// Tailwind's stock blue/green/amber/purple are re-tuned to heritage paint colours,
// so the few semantic colours left in the pages (info, success, notice) sit with the palette.
const midnight = { 50: "#EEF1F6", 100: "#DCE3EE", 200: "#B9C6DC", 300: "#8EA2C4", 400: "#6680AC", 500: "#46629A", 600: "#36528A", 700: "#2E4A7D", 800: "#253C66", 900: "#1D2F50" }
const racing   = { 50: "#EDF3EF", 100: "#D8E6DD", 200: "#B2CDBC", 300: "#85AE95", 400: "#5E8F72", 500: "#437659", 600: "#36664C", 700: "#2F5D46", 800: "#264B39", 900: "#1E3B2D" }
const ochre    = { 50: "#F9F3E6", 100: "#F1E4C6", 200: "#E4CB92", 300: "#D4AE5E", 400: "#C3963B", 500: "#B08128", 600: "#9A6E1E", 700: "#8A6418", 800: "#6E4F14", 900: "#573E10" }
const aubergine = { 50: "#F4F0F4", 100: "#E7DEE7", 200: "#CDBDCD", 300: "#AE96AE", 400: "#8F708F", 500: "#775777", 600: "#654865", 700: "#573E57", 800: "#463246", 900: "#382838" }

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        gray:  stone,
        brand: bronze,
        red:   oxblood,
        blue: midnight, sky: midnight, indigo: midnight,
        green: racing, emerald: racing,
        amber: ochre, orange: ochre, yellow: ochre,
        purple: aubergine, violet: aubergine,
        garage: {
          bg:      "#F6F3EC",   // ivory paper
          surface: "#FFFDF9",   // warm white
          border:  "#E6E0D4",
          muted:   "#6E675B",
          text:    "#1A1714",
          chrome:  "#15130F",   // ink — sidebar / mobile header
          ivory:   "#EDE6D8",   // text on ink
        },
        status: {
          inspect: "#5E6670",   // gunmetal
          parts:   "#8A6418",   // ochre
          repair:  "#2E4A7D",   // midnight blue
          pickup:  "#2F5D46",   // racing green
        },
      },
      fontFamily: {
        sans:    ["'IBM Plex Sans Thai'", "system-ui", "sans-serif"],
        serif:   ["'Trirong'", "'IBM Plex Sans Thai'", "serif"],
        display: ["'Trirong'", "'IBM Plex Sans Thai'", "serif"],
        plate:   ["'Bai Jamjuree'", "'IBM Plex Sans Thai'", "sans-serif"],
        mono:    ["'IBM Plex Mono'", "ui-monospace", "monospace"],
      },
      borderRadius: {
        lg:   "4px",
        xl:   "6px",
        "2xl": "8px",
        "3xl": "10px",
      },
      boxShadow: {
        card:  "0 1px 2px rgba(26,23,20,0.04), 0 12px 32px -20px rgba(26,23,20,0.18)",
        lift:  "0 2px 4px rgba(26,23,20,0.05), 0 20px 40px -20px rgba(26,23,20,0.30)",
        brand: "none",
      },
      letterSpacing: {
        label: "0.18em",
      },
    },
  },
  plugins: [],
}
