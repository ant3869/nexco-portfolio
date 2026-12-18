import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// The page should keep its layout even when a separate CSS request fails.
const inlineStyles: Plugin = {
  name: 'inline-production-styles',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle }) {
      const output = html.replace(
        /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="\/([^"]+\.css)"[^>]*>/g,
        (_, file: string) => {
          const css = bundle?.[file]
          if (css?.type !== 'asset') throw new Error(`Missing compiled stylesheet: ${file}`)
          const source =
            typeof css.source === 'string' ? css.source : new TextDecoder().decode(css.source)
          if (!source.trim() || /<\/style/i.test(source))
            throw new Error('Invalid inline stylesheet')
          return `<style data-nexco>${source}</style>`
        },
      )
      if (!output.includes('<style data-nexco>') || output.includes('rel="stylesheet"'))
        throw new Error('The production HTML must include the complete site CSS')
      return output
    },
  },
}

export default defineConfig({
  plugins: [react(), inlineStyles],
  optimizeDeps: { exclude: ['lucide-react'] },
  build: {
    target: 'es2022',
    rollupOptions: { input: ['index.html', 'projects.html'] },
  },
})
