import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = join(root, 'dist')
const template = await readFile(join(dist, 'index.html'), 'utf8')
const temporary = await mkdtemp(join(root, 'node_modules', '.portfolio-prerender-'))
const site = 'https://willsyn7.github.io/'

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
  for (const route of routes) {
    const { title, markup } = render(route)
    const safeTitle = title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    const canonical = new URL(route, site).href
    const html = template
      .replace(/<title>.*?<\/title>/, () => `<title>${safeTitle}</title>\n    <link rel="canonical" href="${canonical}" />`)
      .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
    if (html === template || !html.includes(markup)) {
      throw new Error(`Could not insert prerendered HTML for ${route}`)
    }
    const directory = join(dist, route)
    await mkdir(directory, { recursive: true })
    await writeFile(join(directory, 'index.html'), html)
    console.log(`Prerendered ${route}`)
  }
} finally {
  await rm(temporary, { recursive: true, force: true })
}
