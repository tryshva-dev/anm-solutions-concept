/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#13120f",
        carbon: "#24201b",
        fog: "#f5f3ee",
        linen: "#fbfaf6",
        brass: "#ad7a38",
        clay: "#b75b42",
        spruce: "#315f58",
        mist: "#dbe7e3",
      },
      boxShadow: {
        soft: "0 22px 60px rgba(31, 27, 22, 0.12)",
        lift: "0 18px 36px rgba(31, 27, 22, 0.18)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
