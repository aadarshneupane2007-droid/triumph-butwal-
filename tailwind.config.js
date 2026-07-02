/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        charcoal: {
          DEFAULT: '#050505',
          secondary: '#0A0A0C',
        },
        triumph: {
          gold: '#C89B3C',
          silver: '#C5C5C5',
          gunmetal: '#5B5B5B',
          bronze: '#7A5A35',
        },
      },
      fontFamily: {
        sans: ['Inter', 'SF Pro Display', 'Neue Haas Grotesk', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '-0.03em',
        tightest: '-0.05em',
      },
    },
  },
  plugins: [],
};
