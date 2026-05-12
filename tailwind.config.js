/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      "colors": {
        "background": "var(--background)",
        "surface": "var(--surface)",
        "surface-variant": "var(--surface-variant)",
        "surface-glass": "var(--surface-glass)",
        "primary": "var(--primary)",
        "primary-fixed": "var(--primary-fixed)",
        "secondary": "var(--secondary)",
        "secondary-fixed": "var(--secondary-fixed)",
        "accent": "var(--accent)",
        "on-surface": "var(--on-surface)",
        "on-surface-variant": "var(--on-surface-variant)",
        "outline": "var(--outline)",
        "outline-variant": "var(--outline-variant)",
      },
      "fontFamily": {
        "sans": ["Geist", "sans-serif"],
        "display": ["Geist", "sans-serif"],
        "mono": ["JetBrains Mono", "monospace"],
      },
      "animation": {
        "spin-slow": "spin 8s linear infinite",
        "pulse-glow": "pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "shimmer": "shimmer 2.5s linear infinite",
      },
      "keyframes": {
        "pulse-glow": {
          "0%, 100%": { opacity: 1, filter: "brightness(1) blur(20px)" },
          "50%": { opacity: 0.8, filter: "brightness(1.5) blur(30px)" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "shimmer": {
          "from": { transform: "translateX(-100%)" },
          "to": { transform: "translateX(100%)" },
        }
      },
      "boxShadow": {
        "glow-primary": "0 0 40px -10px rgba(139, 92, 246, 0.5)",
        "glow-secondary": "0 0 40px -10px rgba(59, 130, 246, 0.5)",
        "glass": "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
      }
    }
  }
}
