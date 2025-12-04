/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Cyber-Industrial Theme
        cyber: {
          background: '#020617', // slate-950
          card: '#0f172a', // slate-900
          border: '#1e293b', // slate-800
          text: '#f8fafc', // slate-50
          muted: '#94a3b8', // slate-400
        },
        status: {
          available: '#10b981', // emerald-500
          occupied: '#f59e0b', // amber-500
          fault: '#f43f5e', // rose-500
          offline: '#64748b', // slate-500
        }
      },
    },
  },
  plugins: [],
}
