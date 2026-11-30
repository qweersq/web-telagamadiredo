/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'bebas': ['"Bebas Neue"', 'cursive'],
        'montserrat': ['Montserrat', 'sans-serif'],
      },
      colors: {
        // Hijau telaga / pepohonan
        telaga: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          200: '#BBF7D0',
          300: '#86EFAC',
          400: '#4ADE80',
          500: '#22C55E',
          600: '#16A34A',
          700: '#15803D',
          800: '#166534',
          900: '#14532D',
          950: '#052E16',
        },
        // Oranye matahari / resto
        senja: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
          800: '#9A3412',
          900: '#7C2D12',
        },
        krem: '#FFFBF5',
        // Palet brand Hasil Boemi (alam Telaga Madiredo)
        boemi: {
          forest: '#31432a', // hijau dalam
          sage: '#e1e4bc',   // hijau muda
          cream: '#f7eec7',  // krem
          earth: '#342923',  // coklat tua
          sky: '#b7dbe8',    // biru langit
        },
      },
    },
  },
  plugins: [],
}

