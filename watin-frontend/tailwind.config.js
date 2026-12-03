/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F6F2FC',
          100: '#EDE5F9',
          200: '#DCCDF2',
          300: '#C3A9E8',
          500: '#7B4FBF', // primary
          600: '#6A42A8',
          700: '#5B3A99', // primary hover
          900: '#3B2468', // deep plum (identity)
        },
        ink: '#2B2140',
        muted: '#665D7B',
        line: '#E6DDF3',
      },
      fontFamily: {
        display: ['Cairo', 'system-ui', 'sans-serif'],
        sans: ['Cairo', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
