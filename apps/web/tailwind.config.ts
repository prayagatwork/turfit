import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#08111f",
        clay: "#f6efe3",
        flare: "#ff6b2c",
        mint: "#c6f3d5",
        sea: "#0b5d66",
        sand: "#dcc9a3"
      },
      boxShadow: {
        card: "0 20px 50px rgba(8, 17, 31, 0.12)"
      },
      borderRadius: {
        "4xl": "2rem"
      }
    }
  },
  plugins: []
};

export default config;

