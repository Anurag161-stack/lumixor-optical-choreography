/**
 * LUMIXOR V16 — Tailwind theme configuration.
 * Font families are intentionally limited to the four requested Google Fonts.
 */
module.exports = {
  content: ["./index.html", "./assets/**/*.js"],
  theme: {
    fontFamily: {
      serif: ['"Viaoda Libre"', "serif"],
      display: ['"Bebas Neue"', "sans-serif"],
      body: ["Imprima", "Inter", "sans-serif"],
      sans: ["Inter", "sans-serif"],
    },
    extend: {
      colors: {
        midnight: "#070A14",
        panel: "#121726",
        acid: "#FF6A1A",
        lilac: "#B9A5FF",
        paper: "#F4F1EA",
      },
      transitionTimingFunction: {
        ease: "cubic-bezier(.22,1,.36,1)",
      },
    },
  },
  plugins: [],
};
