import { createReadStream, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const port = Number(process.env.PORT || 3000)
const host = process.env.HOST || '127.0.0.1'

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

const server = createServer((request, response) => {
  try {
    const pathname = decodeURIComponent(
      new URL(request.url || '/', 'http://localhost').pathname,
    )
    const relativePath = pathname === '/' ? 'presentation/index.html' : pathname.replace(/^\/+/, '')
    const filePath = resolve(root, relativePath)

    if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
      response.writeHead(403)
      response.end('Forbidden')
      return
    }

    const stats = statSync(filePath)
    const target = stats.isDirectory() ? resolve(filePath, 'index.html') : filePath
    const contentType = contentTypes[extname(target)] || 'application/octet-stream'

    response.writeHead(200, {
      'Cache-Control': 'no-cache',
      'Content-Type': contentType,
    })

    if (request.method === 'HEAD') {
      response.end()
      return
    }

    createReadStream(target).pipe(response)
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    response.end('Not found')
  }
})

server.listen(port, host, () => {
  console.log(`Presentation: http://${host}:${port}`)
})
