import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { DEFAULT_SITE_URL, notFoundMeta, pageMeta } from './src/pageMeta.js'

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/**
 * Search and sharing files, written at build time:
 *
 * - One HTML file per page (dist/timeline.html, ...), the same app with that page's title,
 *   description and sharing tags in the <head>. Link previews don't run JavaScript, so they
 *   only see these. The host serves /timeline from timeline.html (cleanUrls in vercel.json).
 * Each also preloads its own first-screen art (`preload` in src/pageMeta.js).
 * - 404.html, which the host sends with a real 404 status for any other address.
 * - robots.txt and sitemap.xml.
 *
 * The sharing tags themselves (canonical, og:*, twitter:*, the 1200 × 630 public/og-image.png)
 * are written out in index.html for the home page; this swaps in each page's text and address.
 * `siteUrl` is the live address: VITE_SITE_URL, else DEFAULT_SITE_URL (src/pageMeta.js).
 */
export function sitePlugin({ siteUrl = DEFAULT_SITE_URL } = {}) {
  let outDir
  let base
  const builtFiles = new Map() // src/assets/... -> its hashed file name

  function headFor(html, meta) {
    const set = (current, pattern, value) => current.replace(pattern, (_, before, after) => before + escapeHtml(value) + after)
    // index.html spells out the default address; a different VITE_SITE_URL replaces it everywhere.
    let page = html.replaceAll(DEFAULT_SITE_URL, siteUrl)
    page = set(page, /(<title>)[^<]*(<\/title>)/, meta.title)
    page = set(page, /(<meta name="description" content=")[^"]*(")/, meta.description)
    page = set(page, /(<meta property="og:title" content=")[^"]*(")/, meta.title)
    page = set(page, /(<meta property="og:description" content=")[^"]*(")/, meta.description)
    page = set(page, /(<meta name="twitter:title" content=")[^"]*(")/, meta.title)
    page = set(page, /(<meta name="twitter:description" content=")[^"]*(")/, meta.description)
    if (meta.path) {
      page = set(page, /(<link rel="canonical" href=")[^"]*(")/, siteUrl + meta.path)
      page = set(page, /(<meta property="og:url" content=")[^"]*(")/, siteUrl + meta.path)
    } else {
      // The 404 page has no address of its own.
      page = page.replace(/\s*<link rel="canonical"[^>]*>/, '').replace(/\s*<meta property="og:url"[^>]*>/, '')
    }

    const extra = meta.preload.map((source) => {
      const file = builtFiles.get(`src/assets/${source}`)
      if (!file) throw new Error(`pageMeta.js preloads src/assets/${source}, which isn't in the build`)
      return `<link rel="preload" as="image" href="${base}${file}" fetchpriority="high" />`
    })
    if (!meta.path) extra.push('<meta name="robots" content="noindex" />')
    return page.replace('</head>', extra.map((tag) => `  ${tag}\n  `).join('') + '</head>')
  }

  return {
    name: 'firehorse-site',
    apply: 'build',
    configResolved(config) {
      base = config.base
      outDir = path.resolve(config.root, config.build.outDir)
    },
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        for (const source of file.originalFileNames ?? []) builtFiles.set(source.replaceAll('\\', '/'), file.fileName)
      }
    },
    closeBundle() {
      const html = readFileSync(path.join(outDir, 'index.html'), 'utf8')
      const write = (file, text) => {
        const target = path.join(outDir, file)
        mkdirSync(path.dirname(target), { recursive: true })
        writeFileSync(target, text)
      }

      const pages = Object.values(pageMeta)
      for (const meta of pages) {
        write(meta.path === '/' ? 'index.html' : `${meta.path.slice(1)}.html`, headFor(html, meta))
      }
      write('404.html', headFor(html, notFoundMeta))

      write('robots.txt', `User-agent: *\nAllow: /\n${siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : ''}`)
      if (siteUrl) {
        const urls = pages.map((meta) => `  <url><loc>${siteUrl}${meta.path}</loc></url>`).join('\n')
        write(
          'sitemap.xml',
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        )
      }
    },
  }
}
