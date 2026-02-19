export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#12131a",
        ocean: "#0b5a7a",
        coral: "#d64550",
        mist: "#eef2f6",
        haze: "#c8d2de",
      },
      boxShadow: {
        glow: "0 0 25px rgba(11, 90, 122, 0.35)",
        ring: "0 0 0 2px rgba(214, 69, 80, 0.6)",
      },
      fontFamily: {
        display: ["Trebuchet MS", "Lucida Sans Unicode", "Lucida Grande", "Tahoma", "sans-serif"],
        body: ["Verdana", "Geneva", "Tahoma", "sans-serif"],
      },
      keyframes: {
        rise: {
          "0%": { opacity: 0, transform: "translateY(12px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        rise: "rise 0.6s ease-out",
      },
    },
  },
  plugins: [],
};
