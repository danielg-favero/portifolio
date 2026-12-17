module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/slices/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      screens: {
        card: { raw: "(min-width: 420px)" },
        desk: { raw: "(min-width: 1024px) and (min-height: 700px)" },
      },
      fontSize: {
        caption: ["var(--text-caption)", { lineHeight: "1.4" }],
        "body-sm": ["var(--text-body-sm)", { lineHeight: "1.5" }],
        body: ["var(--text-body)", { lineHeight: "1.6" }],
        "title-sm": ["var(--text-title-sm)", { lineHeight: "1.3" }],
        title: ["var(--text-title)", { lineHeight: "1.25" }],
        display: ["var(--text-display)", { lineHeight: "1.1" }],
      },
      boxShadow: {
        header: "0 4px 24px rgb(98 25 255 / 0.2)",
      },
      transitionDuration: {
        fast: "150ms",
        base: "300ms",
      },
      animation: {
        typewriter: "typewriter 2s steps(11) forwards",
        caret:
          "typewriter 2s steps(11) forwards, blink 1s steps(11) infinite 2s",
      },
      keyframes: {
        typewriter: {
          to: {
            left: "100%",
          },
        },
        blink: {
          "0%": {
            opacity: "0",
          },
          "0.1%": {
            opacity: "1",
          },
          "50%": {
            opacity: "1",
          },
          "50.1%": {
            opacity: "0",
          },
          "100%": {
            opacity: "0",
          },
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
    colors: {
      primary: {
        100: "#0B0A14",
        95: "#0F0E1D",
        80: "#181635",
        70: "#29255A",
        60: "#6a26fc",
        50: "#6219FF",
        40: "#423B9C",
        30: "#605AA0",
      },
      neutral: {
        100: "#FEFEFE",
      },
      surface: {
        base: "#0B0A14",
        alt: "#0F0E1D",
        raised: "#181635",
        strong: "#29255A",
      },
      content: {
        primary: "#FEFEFE",
        secondary: "#9A94E0",
        accent: "#A57CFF",
        display: "#6A26FC",
      },
      action: {
        bg: "#6219FF",
        hover: "#6A26FC",
        active: "#423B9C",
        fg: "#FEFEFE",
      },
      focus: "#B392FF",
      decor: {
        rail: "#29255A",
        railActive: "#6219FF",
      },
      transparent: "transparent",
      current: "currentColor",
    },
    fontFamily: {
      sans: ["Poppins"],
    },
  },
  plugins: [],
};
