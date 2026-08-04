/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#FFFFFF",
        surface: {
          DEFAULT: "#FAFAFA",
          soft: "#F4F4F5",
          deep: "#0A0A0A"
        },
        hairline: {
          DEFAULT: "#E4E4E7",
          soft: "#F4F4F5"
        },
        sky: {
          light: "#F0F9FF",
          pastel: "#E0F2FE",
          soft: "#BAE6FD",
          border: "#7DD3FC",
          main: "#0284C7"
        },
        ink: {
          DEFAULT: "#0A0A0A",
          muted: "#52525B",
          subtle: "#71717A",
          faint: "#A1A1AA"
        }
      },
      fontFamily: {
        sans: ["Pretendard", "-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"]
      }
    },
  },
  plugins: [],
}
