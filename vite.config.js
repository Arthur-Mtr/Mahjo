import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Sous Windows, le serveur de développement peut rater les modifications de
    // fichiers (par exemple si le dossier est ouvert avec une casse différente,
    // "mahjo" / "MAHJO") et continuer à servir d'anciennes versions du code. Le
    // "polling" vérifie les fichiers à intervalle régulier : un peu plus lent,
    // mais fiable.
    watch: { usePolling: true, interval: 300 },
  },
})
