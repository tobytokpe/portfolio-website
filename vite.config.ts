import { defineConfig, loadEnv, type Plugin } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { SHOWCASE, WORK_VIEWS } from './src/app/data/showcase'


function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

/**
 * Serves api/ask.ts during `npm run dev`, the way Vercel serves it in production, so the AI search works locally.
 * Uses .env.local (server-only values; nothing here reaches the browser bundle).
 */
function devApi(): Plugin {
  return {
    name: 'dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/ask', async (req, res) => {
        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)
          const headers = new Headers()
          for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v)
          headers.set('x-forwarded-for', req.socket.remoteAddress ?? '127.0.0.1')
          const request = new Request(`http://${req.headers.host}/api/ask`, {
            method: req.method,
            headers,
            body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
          })
          const mod = await server.ssrLoadModule('/api/ask.ts')
          const response: Response = await mod.handle(request)
          res.statusCode = response.status
          response.headers.forEach((v, k) => res.setHeader(k, v))
          res.end(await response.text())
        } catch (err) {
          server.config.logger.error(String(err))
          res.statusCode = 500
          res.end(JSON.stringify({ fallback: true }))
        }
      })
    },
  }
}

const SITE = 'https://www.oluwatobi.cc'

/**
 * Link previews don't run JavaScript, so each Work view and each website or brand page gets its own copy of
 * index.html with its own title, description and picture. Product case studies keep the shared one (some are private).
 */
function linkPreviews(): Plugin {
  const escape = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const pages = [
    ...WORK_VIEWS.map((v) => ({
      path: v.path,
      title: v.pageTitle,
      description: `${v.headline.replace(/([^.])$/, '$1.')} ${v.line}`,
      image: v.skill ? SHOWCASE.find((p) => p.skill === v.skill)?.cover : undefined,
    })),
    ...SHOWCASE.map((p) => ({ path: `/works/${p.slug}`, title: `${p.title} — Tobi Olowu`, description: p.description, image: p.cover })),
  ]
  return {
    name: 'link-previews',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (!index || index.type !== 'asset') return
      const html = String(index.source)
      for (const page of pages) {
        const title = escape(page.title)
        const description = escape(page.description)
        let out = html
          .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
          .replace(/(<meta (?:name|property)="(?:og|twitter):title" content=")[^"]*/g, (_m, a) => a + title)
          .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*/g, (_m, a) => a + description)
          .replace(/(<meta property="og:url" content=")[^"]*/, (_m, a) => a + SITE + page.path)
        if (page.image) {
          out = out
            .replace(/(<meta name="twitter:card" content=")[^"]*/, (_m, a) => a + 'summary_large_image')
            .replace('</head>', () => `<meta property="og:image" content="${SITE}${page.image}" /><meta name="twitter:image" content="${SITE}${page.image}" /></head>`)
        }
        this.emitFile({ type: 'asset', fileName: `${page.path.slice(1)}/index.html`, source: out })
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  // Server-only env for the dev API (GEMINI_API_KEY etc.). Never exposed to client code: only VITE_* is.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  return {
  plugins: [
    devApi(),
    figmaAssetResolver(),
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
    linkPreviews(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
}
})
