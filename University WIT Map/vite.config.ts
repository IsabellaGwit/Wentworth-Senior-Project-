import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import type { IncomingMessage } from 'node:http'
import path from 'node:path'

import siteConfiguration from './.figma/make/site.json'


// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // .figma/make/deploy-preview passes `--mode development` for cached-preview builds.
  const emitSourcemaps = mode === 'development'

  return {
    base: process.env.FIGMA_PUBLIC_URL ? `${process.env.FIGMA_PUBLIC_URL}/` : '/',
    build: {
      sourcemap: emitSourcemaps ? 'inline' : false,
      minify: !emitSourcemaps,
    },
    plugins: [
react(),
      tailwindcss(),
      figmaSiteConfiguration(siteConfiguration),
      figmaErrorOverlayReplay(),
      figmaReactRefreshBoundaryFallback(),
      figmaMakeKitPlugin({ storiesGlob: '/src/**/*.stories.{ts,tsx,js,jsx}' }),
      hotspotDebugPlugin(),
      floorPlanEditorPlugin(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      host: process.env.FIGMA_DEV_SERVER_HOST || '0.0.0.0',
      port: parseInt(process.env.PORT || '8443'),
      strictPort: true,
      watch: {
        ignored: [
          '**/.figma/**',
],
      },
    },
    preview: {
      host: process.env.FIGMA_DEV_SERVER_HOST || '0.0.0.0',
      port: parseInt(process.env.PORT || '8443'),
    },
  }
})

function floorPlanEditorPlugin(): Plugin {
  const assetRoot = path.resolve(__dirname, 'src/assets/floor-plans')
  const segmentPattern = /^[a-z0-9][a-z0-9-]{0,79}$/

  return {
    name: 'floor-plan-editor',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const endpoint = req.url?.split('?')[0]
        if (
          endpoint !== '/__debug/floor-plan/save' &&
          endpoint !== '/__debug/floor-plan/image' &&
          endpoint !== '/__debug/floor-plan/svg' &&
          endpoint !== '/__debug/floor-plan/load'
        ) return next()
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Allow', 'POST')
          res.end(JSON.stringify({ error: 'Use POST to save floor-plan data.' }))
          return
        }
        if (!isLocalDevelopmentRequest(req)) {
          res.statusCode = 403
          res.end(JSON.stringify({ error: 'Floor-plan editing is only available from a local development page.' }))
          return
        }

        const maxBodySize = endpoint.endsWith('/image') || endpoint.endsWith('/svg') ? 25 * 1024 * 1024
          : endpoint.endsWith('/load') ? 8 * 1024
            : 3 * 1024 * 1024
        void readRequestBody(req, maxBodySize).then(async body => {
          let statusCode = 400
          try {
            const payload = JSON.parse(body) as Record<string, unknown>
            const locationId = payload.locationId
            const floorFolder = payload.floorFolder
            if (typeof locationId !== 'string' || !segmentPattern.test(locationId)) {
              throw new Error('Invalid building folder.')
            }
            if (typeof floorFolder !== 'string' || !segmentPattern.test(floorFolder)) {
              throw new Error('Invalid floor folder.')
            }
            const outputDirectory = path.join(assetRoot, locationId, floorFolder)

            if (endpoint.endsWith('/load')) {
              statusCode = 500
              try {
                const draft = JSON.parse(await readFile(path.join(outputDirectory, 'plan.debug.json'), 'utf8'))
                res.statusCode = 200
                res.end(JSON.stringify({ draft }))
              } catch (cause) {
                if (cause && typeof cause === 'object' && 'code' in cause && cause.code === 'ENOENT') {
                  res.statusCode = 200
                  res.end(JSON.stringify({ draft: null }))
                  return
                }
                throw cause
              }
              return
            }

            if (endpoint.endsWith('/image')) {
              const fileName = payload.fileName
              const dataUrl = payload.dataUrl
              if (typeof fileName !== 'string' || !/^[a-z0-9][a-z0-9-]{0,100}\.(?:jpg|jpeg|png|webp)$/.test(fileName)) {
                throw new Error('Invalid image file name.')
              }
              if (typeof dataUrl !== 'string') throw new Error('Image data is missing.')
              const imageMatch = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl)
              if (!imageMatch) throw new Error('Choose a valid JPEG, PNG, or WebP image.')
              const imageBytes = Buffer.from(imageMatch[2], 'base64')
              if (imageBytes.length === 0 || imageBytes.length > 18 * 1024 * 1024) {
                throw new Error('Images must be smaller than 18 MB.')
              }
              const validExtensions: Record<string, string[]> = {
                jpeg: ['jpg', 'jpeg'],
                png: ['png'],
                webp: ['webp'],
              }
              const extension = fileName.split('.').pop() ?? ''
              if (!validExtensions[imageMatch[1]].includes(extension)) throw new Error('Image extension does not match its format.')

              statusCode = 500
              await mkdir(outputDirectory, { recursive: true })
              await writeFile(path.join(outputDirectory, fileName), imageBytes)
              res.statusCode = 200
              res.end(JSON.stringify({ path: `/src/assets/floor-plans/${locationId}/${floorFolder}/${fileName}` }))
              return
            }

            if (endpoint.endsWith('/svg')) {
              const fileName = payload.fileName
              const svg = payload.svg
              if (fileName !== 'floor-plan-background.svg') throw new Error('Invalid SVG file name.')
              if (typeof svg !== 'string' || Buffer.byteLength(svg, 'utf8') > 18 * 1024 * 1024) {
                throw new Error('SVG floor plans must be smaller than 18 MB.')
              }
              if (!/<svg\b/i.test(svg) || !/<\/svg>/i.test(svg) || /<script\b|\bon[a-z]+\s*=|<foreignObject\b/i.test(svg)) {
                throw new Error('Choose a valid, non-executable SVG document.')
              }

              statusCode = 500
              await mkdir(outputDirectory, { recursive: true })
              await writeFile(path.join(outputDirectory, fileName), svg, 'utf8')
              res.statusCode = 200
              res.end(JSON.stringify({ path: `/src/assets/floor-plans/${locationId}/${floorFolder}/${fileName}` }))
              return
            }

            const draft = payload.draft
            const svg = payload.svg
            if (!draft || typeof draft !== 'object') {
              throw new Error('Floor-plan draft must be an object.')
            }
            const draftRecord = draft as { elements?: unknown; rooms?: unknown; doors?: unknown }
            if (!Array.isArray(draftRecord.rooms) && !Array.isArray(draftRecord.elements)) {
              throw new Error('Floor-plan draft must include a rooms array.')
            }
            if (svg !== null && (typeof svg !== 'string' || !svg.trimStart().startsWith('<svg') || !svg.includes('</svg>'))) {
              throw new Error('Export must be a valid SVG document.')
            }

            statusCode = 500
            await mkdir(outputDirectory, { recursive: true })
            await writeFile(path.join(outputDirectory, 'plan.debug.json'), `${JSON.stringify(draft, null, 2)}\n`, 'utf8')
            if (typeof svg === 'string') {
              await writeFile(path.join(outputDirectory, 'floor-plan.debug.svg'), svg, 'utf8')
            }
            res.statusCode = 200
            res.end(JSON.stringify({ draftPath: `src/assets/floor-plans/${locationId}/${floorFolder}/plan.debug.json` }))
          } catch (cause) {
            res.statusCode = statusCode
            res.end(JSON.stringify({ error: cause instanceof Error ? cause.message : 'Could not save floor-plan data.' }))
          }
        }).catch(cause => {
          res.statusCode = cause instanceof RequestBodyTooLargeError ? 413 : 400
          res.end(JSON.stringify({ error: cause instanceof Error ? cause.message : 'Could not read the request.' }))
        })
      })
    },
  }
}

class RequestBodyTooLargeError extends Error {}

function readRequestBody(req: IncomingMessage, maxBytes: number): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = ''
    let bytes = 0
    let settled = false
    req.setEncoding('utf8')
    req.on('data', (chunk: string) => {
      if (settled) return
      bytes += Buffer.byteLength(chunk)
      if (bytes > maxBytes) {
        settled = true
        reject(new RequestBodyTooLargeError('Request body is too large.'))
        return
      }
      body += chunk
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      resolve(body)
    })
    req.on('error', cause => {
      if (settled) return
      settled = true
      reject(cause)
    })
  })
}

function isLocalDevelopmentRequest(req: IncomingMessage) {
  const host = req.headers.host
  const origin = req.headers.origin
  if (!host || !origin) return false
  try {
    const hostname = new URL(`http://${host}`).hostname.replace(/^\[|\]$/g, '')
    const originUrl = new URL(origin)
    return ['localhost', '127.0.0.1', '::1'].includes(hostname)
      && (originUrl.protocol === 'http:' || originUrl.protocol === 'https:')
      && originUrl.host === host
  } catch {
    return false
  }
}

function hotspotDebugPlugin(): Plugin {
  return {
    name: 'hotspot-debug-writer',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== '/__debug/hotspot') return next()
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Allow', 'POST')
          res.end()
          return
        }

        const host = req.headers.host
        const origin = req.headers.origin
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        let hostName: string | null = null
        let originUrl: URL | null = null
        try {
          if (host) hostName = new URL(`http://${host}`).hostname.replace(/^\[|\]$/g, '')
          if (origin) originUrl = new URL(origin)
        } catch {
          hostName = null
          originUrl = null
        }
        const allowedHosts = new Set(['localhost', '127.0.0.1', '::1'])
        if (!host || !origin || !hostName || !allowedHosts.has(hostName)) {
          res.statusCode = 403
          res.end(JSON.stringify({ error: 'Hotspot writing is only available from a local development page.' }))
          return
        }
        if (!originUrl || (originUrl.protocol !== 'http:' && originUrl.protocol !== 'https:') || originUrl.host !== host) {
          res.statusCode = 403
          res.end(JSON.stringify({ error: 'Hotspot writing requires the local development page.' }))
          return
        }

        let body = ''
        let oversized = false
        req.setEncoding('utf8')
        req.on('data', chunk => {
          if (oversized) return
          body += chunk
          if (body.length > 8_192) {
            oversized = true
            body = ''
            res.statusCode = 413
            res.end(JSON.stringify({ error: 'Hotspot data is too large.' }))
          }
        })
        req.on('end', () => {
          if (oversized || res.writableEnded) return
          void (async () => {
            try {
              const hotspot = JSON.parse(body) as Record<string, unknown>
              const readString = (field: string) => {
                const value = hotspot[field]
                if (typeof value !== 'string' || !value.trim() || value.length > 120) {
                  throw new Error(`${field} must be a non-empty string of at most 120 characters.`)
                }
                return value.trim()
              }
              const id = readString('id')
              const label = readString('label')
              const targetRoomId = readString('targetRoomId')
              const roomId = readString('roomId')
              const { yaw, pitch } = hotspot
              if (typeof yaw !== 'number' || !Number.isFinite(yaw) || yaw < -180 || yaw > 180) {
                throw new Error('yaw must be a number between -180 and 180.')
              }
              if (typeof pitch !== 'number' || !Number.isFinite(pitch) || pitch < -85 || pitch > 85) {
                throw new Error('pitch must be a number between -85 and 85.')
              }

              const snippet = `  { roomId: ${JSON.stringify(roomId)}, hotspot: { id: ${JSON.stringify(id)}, label: ${JSON.stringify(label)}, targetRoomId: ${JSON.stringify(targetRoomId)}, yaw: ${yaw.toFixed(1)}, pitch: ${pitch.toFixed(1)} } },`
              const outputPath = path.resolve(__dirname, 'src/data/hotspots.debug.ts')
              const content = await readFile(outputPath, 'utf8')
              if (!/\n\]\s*$/.test(content)) throw new Error('Could not find the hotspot list in src/data/hotspots.debug.ts.')
              await writeFile(outputPath, content.replace(/\n\]\s*$/, `\n${snippet}\n]\n`), 'utf8')
              res.statusCode = 200
              res.end(JSON.stringify({ ok: true }))
            } catch (cause) {
              res.statusCode = 400
              res.end(JSON.stringify({ error: cause instanceof Error ? cause.message : 'Could not save hotspot.' }))
            }
          })()
        })
      })
    },
  }
}

type FigmaSiteConfiguration = {
  title?: string
  description?: string
  language?: string
  robots?: {
    index?: boolean
  }
  icons?: {
    icon?: string
  }
  openGraph?: {
    image?: string
  }
  analytics?: {
    googleAnalyticsId?: string
  }
  customScripts?: {
    headStart?: string
    headEnd?: string
    bodyStart?: string
    bodyEnd?: string
  }
  accessibility?: {
    addBypassLinks?: boolean
  }
}

/** Applies /.figma/make/site.json to the generated document shell. */
function figmaSiteConfiguration(config: FigmaSiteConfiguration): Plugin {
  function sanitizeHtmlValue(value: string | undefined): string {
    return value?.replace(/[^a-zA-Z0-9_-]/g, '') || ''
  }
  function escapeHtmlText(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }
  function replaceHtmlCommentSlot(html: string, slotName: string, content: string): string {
    return html.replace(`<!-- ${slotName} -->`, content)
  }

  const title = config.title ?? "Figma Make App"
  const description = config.description ?? ''
  const favicon = config.icons?.icon ?? ''
  const socialImage = config.openGraph?.image ?? ''
  const language = sanitizeHtmlValue(config.language) || 'en'
  const googleAnalyticsId = sanitizeHtmlValue(config.analytics?.googleAnalyticsId)
  const headStart = config.customScripts?.headStart ?? ''
  const headEnd = config.customScripts?.headEnd ?? ''
  const bodyStart = config.customScripts?.bodyStart ?? ''
  const bodyEnd = config.customScripts?.bodyEnd ?? ''
  const robotsTxt = config.robots?.index === false ? 'User-agent: *\nDisallow: /\n' : ''

  return {
    name: 'figma-site-configuration',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!robotsTxt || req.url?.split('?')[0] !== '/robots.txt') return next()

        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end(robotsTxt)
      })
    },
    generateBundle() {
      if (!robotsTxt) return

      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: robotsTxt,
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        let result = html
        result = replaceHtmlCommentSlot(result, 'figma:lang', language)
        result = replaceHtmlCommentSlot(result, 'figma:title', escapeHtmlText(title))
        result = replaceHtmlCommentSlot(result, 'figma:head-start', headStart)
        result = replaceHtmlCommentSlot(result, 'figma:head-end', headEnd)
        result = replaceHtmlCommentSlot(result, 'figma:body-start', bodyStart)
        result = replaceHtmlCommentSlot(result, 'figma:body-end', bodyEnd)

        const tags: HtmlTagDescriptor[] = []
        if (description) {
          tags.push({ tag: 'meta', attrs: { name: 'description', content: description }, injectTo: 'head' })
        }
        if (config.robots?.index === false) {
          tags.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' })
        }
        if (favicon) {
          tags.push({ tag: 'link', attrs: { rel: 'icon', href: favicon }, injectTo: 'head' })
        }
        if (title) {
          tags.push({ tag: 'meta', attrs: { property: 'og:title', content: title }, injectTo: 'head' })
        }
        if (description) {
          tags.push({ tag: 'meta', attrs: { property: 'og:description', content: description }, injectTo: 'head' })
        }
        if (socialImage) {
          tags.push(
            { tag: 'meta', attrs: { property: 'og:image', content: socialImage }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:image', content: socialImage }, injectTo: 'head' },
          )
        }

        if (googleAnalyticsId) {
          tags.push(
            {
              tag: 'script',
              attrs: {
                async: true,
                src: `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`,
              },
              injectTo: 'head',
            },
            {
              tag: 'script',
              children: `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', ${JSON.stringify(googleAnalyticsId)});
`,
              injectTo: 'head',
            },
          )
        }

        if (config.accessibility?.addBypassLinks) {
          tags.push(
            {
              tag: 'style',
              children: `
  .figma-bypass-link {
    position: fixed;
    top: 8px;
    left: 8px;
    z-index: 2147483647;
    transform: translateY(-150%);
    border-radius: 6px;
    background: #111827;
    color: #fff;
    padding: 8px 12px;
    font: 600 14px/1.2 system-ui, sans-serif;
    text-decoration: none;
  }
  .figma-bypass-link:focus {
    transform: translateY(0);
  }
`,
              injectTo: 'head',
            },
            {
              tag: 'a',
              attrs: { class: 'figma-bypass-link', href: '#root' },
              children: 'Skip to content',
              injectTo: 'body-prepend',
            },
          )
        }

        return {
          html: result,
          tags,
        }
      },
    },
  }
}

/**
 * Replay the most recent build error to clients that connect after
 * it was first broadcast. Vite buffers an error payload only while
 * no clients are connected and clears the buffer on the first
 * reconnect (see `bufferedMessage` in `createWebSocketServer`), so
 * if the preview iframe reloads after Vite already delivered an
 * error to a live socket, the new socket misses the payload and
 * the overlay stays hidden even though the build is still broken.
 * We intercept `ws.send` to remember the latest error and replay
 * it on every new connection; the cache clears on a successful
 * `update` or `full-reload` so a stale overlay can't survive a
 * fixed build.
 */
function figmaErrorOverlayReplay(): Plugin {
  return {
    name: 'figma-error-overlay-replay',
    apply: 'serve',
    configureServer(server) {
      let lastError: object | null = null

      const origSend = server.ws.send.bind(server.ws) as (...args: any[]) => void
      server.ws.send = ((...args: any[]) => {
        const payload = args[0]
        if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
          const type = (payload as { type?: string }).type
          if (type === 'error') {
            lastError = payload as object
          } else if (type === 'update' || type === 'full-reload') {
            lastError = null
          }
        }
        return origSend(...args)
      }) as typeof server.ws.send

      server.ws.on('connection', (socket) => {
        if (lastError !== null) {
          socket.send(JSON.stringify(lastError))
        }
      })
    },
  }
}

/**
 * Reload when a module that previously defined a React Refresh boundary stops
 * defining one. This happens when an agent moves a component into a new file
 * and replaces the old module with a re-export:
 *
 *   export { default } from './app/App'
 *
 * Vite otherwise accepts the update using the previous module's HMR boundary,
 * but the re-export-only transform no longer registers a replacement for the
 * mounted component family. React reports a successful refresh while leaving
 * the old tree mounted until the page is reloaded.
 */
function figmaReactRefreshBoundaryFallback(): Plugin {
  type ModuleNode = import('vite').ModuleNode
  const hadRefreshBoundary = new Map<string, boolean>()
  const lostRefreshBoundaries = new Set<string>()
  let sendFullReload: (() => void) | null = null

  return {
    name: 'figma-react-refresh-boundary-fallback',
    apply: 'serve',
    enforce: 'post',
    configureServer(server) {
      sendFullReload = () => server.ws.send({ type: 'full-reload', path: '*' })
    },
    handleHotUpdate({ modules, server, timestamp }) {
      if (lostRefreshBoundaries.size === 0) return

      const visited = new Set<ModuleNode>()
      const pending = [...modules]
      while (pending.length > 0) {
        const current = pending.pop()
        if (!current || visited.has(current)) continue
        visited.add(current)

        const moduleId = current.id?.split('?')[0]
        if (moduleId && lostRefreshBoundaries.has(moduleId)) {
          const invalidated = new Set<ModuleNode>()
          for (const updatedModule of modules) {
            server.moduleGraph.invalidateModule(updatedModule, invalidated, timestamp, true)
          }
          sendFullReload?.()
          return []
        }

        pending.push(...current.importers)
      }
    },
    transform(code, id) {
      if (!/\.[jt]sx?(?:\?|$)/.test(id) || id.includes('/node_modules/')) return null

      const moduleId = id.split('?')[0] ?? id
      const hasRefreshBoundary = code.includes('registerExportsForReactRefresh')
      const previousHadRefreshBoundary = hadRefreshBoundary.get(moduleId)
      hadRefreshBoundary.set(moduleId, hasRefreshBoundary)

      if (hasRefreshBoundary) lostRefreshBoundaries.delete(moduleId)
      if (previousHadRefreshBoundary && !hasRefreshBoundary) {
        lostRefreshBoundaries.add(moduleId)
        queueMicrotask(() => sendFullReload?.())
      }

      return null
    },
  }
}

/**
 * Serves a blank render-target page at /.figma/make/kit.html that
 * the Figma preview script drives directly. The page exposes a
 * registry of every file matching `storiesGlob` on
 * window.__FIGMA__.stories so the design surface can dynamically
 * import + mount each entry into its own grid view.
 *
 * Dev-only: `apply: 'serve'` gates the plugin to `vite dev`. Prod
 * builds (`vite build`) skip it entirely so the route doesn't leak
 * into shipped bundles.
 */
function figmaMakeKitPlugin(options: { storiesGlob: string | string[] }): Plugin {
  const storiesGlob = Array.isArray(options.storiesGlob) ? options.storiesGlob : [options.storiesGlob]
  const ROUTE = '/.figma/make/kit.html'
  const VIRTUAL_ID = 'virtual:figma-stories'
  const RESOLVED_ID = '\0' + VIRTUAL_ID
  const STORIES_MODULE = `export const stories = import.meta.glob(${JSON.stringify(storiesGlob)})`
  const HTML_BOOTSTRAP = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body>
<div id="figma-make-kit-root"></div>
<script type="module">
  import { stories } from 'virtual:figma-stories'
  window.__FIGMA__ = Object.assign(window.__FIGMA__ ?? {}, { stories })
  window.dispatchEvent(new CustomEvent('figma.ready'))
</script>
</body>
</html>`

  return {
    name: 'figma-make-kit',
    apply: 'serve',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      return null
    },
    load(id) {
      if (id !== RESOLVED_ID) return null
      return STORIES_MODULE
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || ''
        if (url.split('?')[0] !== ROUTE) return next()

        try {
          res.setHeader('Content-Type', 'text/html')
          res.end(await server.transformIndexHtml(url, HTML_BOOTSTRAP))
        } catch (err) {
          next(err as Error)
        }
      })
    },
  }
}
