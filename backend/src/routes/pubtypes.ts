import { FastifyInstance } from 'fastify'
import path from 'path'
import fs from 'fs'
import AdmZip from 'adm-zip'
import Handlebars from 'handlebars'
import { PrismaClient } from '@prisma/client'
import { pipeline } from 'stream'
import { promisify } from 'util'

const pipe = promisify(pipeline)

export default async function registerPubtypesRoutes(app: FastifyInstance, prisma: PrismaClient) {
  const DATA_DIR = path.join(process.cwd(), 'data')
  const STORAGE_DIR = path.join(process.cwd(), 'storage')
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(STORAGE_DIR)) fs.mkdirSync(STORAGE_DIR, { recursive: true })

  // list
  app.get('/api/pubtypes', async () => {
    const rows = await prisma.pubType.findMany({ orderBy: { id: 'desc' } })
    return rows.map(r => ({
      ...r,
      specJson: r.specJson ? JSON.parse(r.specJson) : null,
      templates: r.templates ? JSON.parse(r.templates) : null
    }))
  })

  // get by id
  app.get('/api/pubtypes/:id', async (request, reply) => {
    const { id } = request.params as any
    const row = await prisma.pubType.findUnique({ where: { id: Number(id) } })
    if (!row) return reply.code(404).send({ error: 'not found' })
    return { ...row, specJson: row.specJson ? JSON.parse(row.specJson) : null, templates: row.templates ? JSON.parse(row.templates) : null }
  })

  // create
  app.post('/api/pubtypes', async (request, reply) => {
    const body = await request.body as any
    if (!body || !body.name) return reply.code(400).send({ error: 'name required' })
    const created = await prisma.pubType.create({ data: {
      name: body.name,
      description: body.description ?? null,
      specJson: JSON.stringify(body.spec ?? {}),
      templates: body.templates ? JSON.stringify(body.templates) : null
    }})
    return { ...created, specJson: created.specJson ? JSON.parse(created.specJson) : null, templates: created.templates ? JSON.parse(created.templates) : null }
  })

  // update
  app.put('/api/pubtypes/:id', async (request, reply) => {
    const { id } = request.params as any
    const body = await request.body as any
    const updated = await prisma.pubType.update({ where: { id: Number(id) }, data: {
      name: body.name,
      description: body.description ?? null,
      specJson: body.spec ? JSON.stringify(body.spec) : undefined,
      templates: body.templates ? JSON.stringify(body.templates) : undefined
    }})
    return { ...updated, specJson: updated.specJson ? JSON.parse(updated.specJson) : null, templates: updated.templates ? JSON.parse(updated.templates) : null }
  })

  // import .pubtype zip via multipart
  app.post('/api/pubtypes/import', async (request: any, reply) => {
    const parts = request.parts()
    for await (const part of parts) {
      if (part.file) {
        const filename = part.filename || `upload-${Date.now()}.zip`
        const tmp = path.join(STORAGE_DIR, filename)
        const writeStream = fs.createWriteStream(tmp)
        await pipe(part.file, writeStream)

        const zip = new AdmZip(tmp)
        const extractDir = path.join(STORAGE_DIR, `import-${Date.now()}-${path.basename(filename, '.zip')}`)
        zip.extractAllTo(extractDir, true)

        const manifestPath = path.join(extractDir, 'manifest.json')
        if (!fs.existsSync(manifestPath)) return reply.code(400).send({ error: 'manifest.json not found in package' })
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
        const specPath = path.join(extractDir, manifest.spec || 'spec.json')
        if (!fs.existsSync(specPath)) return reply.code(400).send({ error: 'spec.json not found in package' })
        const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'))
        const templatesDir = path.join(extractDir, manifest.templatesDir || 'templates')
        let templatesJson: Record<string,string> = {}
        if (fs.existsSync(templatesDir)) {
          const files = fs.readdirSync(templatesDir)
          files.forEach(f => { templatesJson[f] = fs.readFileSync(path.join(templatesDir, f), 'utf8') })
        }
        const res = await prisma.pubType.create({ data: { name: manifest.name, description: manifest.description ?? null, specJson: JSON.stringify(spec), templates: JSON.stringify(templatesJson) }})
        return { success: true, id: res.id }
      }
    }
    return reply.code(400).send({ error: 'no file' })
  })

  // export pubtype as zip
  app.get('/api/pubtypes/export/:id', async (request, reply) => {
    const { id } = request.params as any
    const row = await prisma.pubType.findUnique({ where: { id: Number(id) } })
    if (!row) return reply.code(404).send({ error: 'not found' })
    const tmpDir = path.join(STORAGE_DIR, `export-${Date.now()}-${id}`)
    fs.mkdirSync(tmpDir, { recursive: true })
    const manifest = { name: row.name, description: row.description ?? '', spec: 'spec.json', templatesDir: 'templates' }
    fs.writeFileSync(path.join(tmpDir, 'manifest.json'), JSON.stringify(manifest, null, 2))
    fs.writeFileSync(path.join(tmpDir, 'spec.json'), row.specJson)
    const templates = row.templates ? JSON.parse(row.templates) : {}
    const tdir = path.join(tmpDir, 'templates')
    if (!fs.existsSync(tdir)) fs.mkdirSync(tdir, { recursive: true })
    Object.entries(templates).forEach(([name, content]) => fs.writeFileSync(path.join(tdir, name), content as string))
    const zip = new AdmZip()
    zip.addLocalFolder(tmpDir)
    const zipPath = path.join(STORAGE_DIR, `pubtype-export-${id}.zip`)
    zip.writeZip(zipPath)
    reply.header('Content-Type', 'application/zip')
    return fs.createReadStream(zipPath)
  })

  // simple static generator: render all publications for a pubtype into an output folder
  app.post('/api/generate/:pubtypeId', async (request, reply) => {
    const { pubtypeId } = request.params as any
    const outDir = path.join(STORAGE_DIR, `output-${Date.now()}`)
    fs.mkdirSync(outDir, { recursive: true })
    const pt = await prisma.pubType.findUnique({ where: { id: Number(pubtypeId) } })
    if (!pt) return reply.code(404).send({ error: 'pub type not found' })
    const templates = pt.templates ? JSON.parse(pt.templates) : {}
    const listTemplate = templates['list.hbs']
    const detailTemplate = templates['detail.hbs']
    const publications = await prisma.publication.findMany({ where: { pubtypeId: Number(pubtypeId) } })
    const compiledDetail = detailTemplate ? Handlebars.compile(detailTemplate) : null
    const compiledList = listTemplate ? Handlebars.compile(listTemplate) : null
    publications.forEach(pub => {
      const html = compiledDetail ? compiledDetail({ ...pub, metadata: pub.metadata ? JSON.parse(pub.metadata) : {} }) : `<h1>${pub.title}</h1><div>${pub.body || ''}</div>`
      const slug = pub.slug || `pub-${pub.id}`
      const dir = path.join(outDir, slug)
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, 'index.html'), html)
    })
    if (compiledList) {
      const html = compiledList({ items: publications.map(p => ({ ...p, metadata: p.metadata ? JSON.parse(p.metadata) : {} })) })
      fs.writeFileSync(path.join(outDir, 'index.html'), html)
    }
    return { success: true, outDir }
  })

  // publish endpoint (stub)
  app.post('/api/publish', async (request, reply) => {
    const body = await request.body as any
    const { outDir } = body
    if (!outDir || !fs.existsSync(outDir)) return reply.code(400).send({ error: 'outDir missing or not found' })
    function walk(dir: string) {
      const items: string[] = []
      for (const f of fs.readdirSync(dir)) {
        const full = path.join(dir, f)
        const stat = fs.statSync(full)
        if (stat.isDirectory()) items.push(...walk(full))
        else items.push(path.relative(outDir, full))
      }
      return items
    }
    const list = walk(outDir)
    return { success: true, files: list }
  })
}

