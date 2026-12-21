import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = join(root, 'dist')
const template = await readFile(join(dist, 'index.html'), 'utf8')
const temporary = await mkdtemp(join(root, 'node_modules', '.portfolio-prerender-'))
const site = 'https://willsyn7.github.io/'

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

try {
  await build({
    root,
    build: {
      ssr: 'src/entry-server.tsx',
      outDir: temporary,
      emptyOutDir: true,
      copyPublicDir: false,
    },
  })

  const { routes, render } = await import(pathToFileURL(join(temporary, 'entry-server.js')).href)
  const entries = []
  for (const route of routes) {
    const { title, description, markup } = render(route)
    const canonical = new URL(route, site).href
    const html = template
      .replace(/<title>.*?<\/title>/, () => [
        `<title>${escapeHtml(title)}</title>`,
        `<meta name="description" content="${escapeHtml(description)}" />`,
        `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
      ].join('\n    '))
      .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
    if (html === template || !html.includes(markup)) {
      throw new Error(`Could not insert prerendered HTML for ${route}`)
    }
    const directory = join(dist, route)
    await mkdir(directory, { recursive: true })
    await writeFile(join(directory, 'index.html'), html)
    entries.push({ title, description, canonical })
    console.log(`Prerendered ${route}`)
  }

  const sitemapUrl = new URL('sitemap.xml', site).href
  const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(({ canonical }) => `  <url><loc>${escapeHtml(canonical)}</loc></url>`), '</urlset>', ''].join('\n')
  const llms = ['# Saw Yan Naing Portfolio', '', '> Public portfolio content for Saw Yan Naing, including OS Analytics engineering walkthroughs, personal projects, and education.', '', '## Pages', '',
    ...entries.map(({ title, description, canonical }) => `- [${title}](${canonical}): ${description}`), ''].join('\n')
  await Promise.all([
    writeFile(join(dist, 'sitemap.xml'), sitemap),
    writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${sitemapUrl}\n`),
    writeFile(join(dist, 'llms.txt'), llms),
  ])
} finally {
  await rm(temporary, { recursive: true, force: true })
}
