import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        espresso: "#3B241B",  // nav, footer, headings, primary buttons
        walnut: "#654735",    // secondary buttons, accents
        clay: "#A17C62",      // borders, subtle details (use sparingly)
        ivory: "#F5F0E8",     // page background
        linen: "#E8DED2",     // section separation, dividers
        white: "#FFFFFF",     // product areas, forms
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
} satisfies Config;
