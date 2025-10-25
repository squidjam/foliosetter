import Fastify from 'fastify'
import multipart from '@fastify/multipart'
import fs from 'fs'
import path from 'path'
import Handlebars from 'handlebars'
import Database from 'better-sqlite3'
import AdmZip from 'adm-zip'

const PORT = 4000
const DATA_DIR = path.join(process.cwd(), 'backend', 'data')
const STORAGE_DIR = path.join(process.cwd(), 'backend', 'storage')

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
if (!fs.existsSync(STORAGE_DIR)) fs.mkdirSync(STORAGE_DIR, { recursive: true })

const dbPath = path.join(DATA_DIR, 'app.db')
const db = new Database(dbPath)

// simple schema init
db.exec(`
CREATE TABLE IF NOT EXISTS pub_types (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  spec_json TEXT NOT NULL,
  templates_json TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS publications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT UNIQUE,
  summary TEXT,
  body TEXT,
  pubtype_id INTEGER,
  metadata TEXT,
  status TEXT DEFAULT 'draft',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`)

const app = Fastify({ logger: true })

app.register(multipart)

// utility helpers
function rowToJson(row) {
  if (!row) return null
  return Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v]))
}

// pubtypes list
app.get('/api/pubtypes', async (req, reply) => {
  const rows = db.prepare('SELECT * FROM pub_types ORDER BY id DESC').all()
  return rows
})

app.get('/api/pubtypes/:id', async (req, reply) => {
  const { id } = req.params
  const row = db.prepare('SELECT * FROM pub_types WHERE id = ?').get(id)
  if (!row) return reply.code(404).send({ error: 'not found' })
  row.spec_json = JSON.parse(row.spec_json)
  row.templates_json = row.templates_json ? JSON.parse(row.templates_json) : {}
  return row
})

app.post('/api/pubtypes', async (req, reply) => {
  const body = await req.body
  const { name, description, spec } = body
  const specJson = JSON.stringify(spec || {})
  const res = db.prepare('INSERT INTO pub_types (name, description, spec_json) VALUES (?, ?, ?)').run(name, description || '', specJson)
  const id = res.lastInsertRowid
  const row = db.prepare('SELECT * FROM pub_types WHERE id = ?').get(id)
  row.spec_json = JSON.parse(row.spec_json)
  return row
})

// import .pubtype (zip) -> store templates and spec
app.post('/api/pubtypes/import', async (req, reply) => {
  const parts = req.parts()
  for await (const part of parts) {
    if (part.file) {
      const filename = part.filename
      const tmp = path.join(STORAGE_DIR, filename)
      const writeStream = fs.createWriteStream(tmp)
      await part.file.pipe(writeStream)
      // unzip
      const zip = new AdmZip(tmp)
      const extractDir = path.join(STORAGE_DIR, `${Date.now()}-${path.basename(filename, '.zip')}`)
      zip.extractAllTo(extractDir, true)
      // read manifest
      const manifestPath = path.join(extractDir, 'manifest.json')
      if (!fs.existsSync(manifestPath)) {
        return reply.code(400).send({ error: 'manifest.json not found in package' })
      }
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
      const specPath = path.join(extractDir, manifest.spec || 'spec.json')
      if (!fs.existsSync(specPath)) {
        return reply.code(400).send({ error: 'spec.json not found in package' })
      }
      const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'))
      const templatesDir = path.join(extractDir, manifest.templatesDir || 'templates')
      let templatesJson = {}
      if (fs.existsSync(templatesDir)) {
        const files = fs.readdirSync(templatesDir)
        files.forEach(f => {
          templatesJson[f] = fs.readFileSync(path.join(templatesDir, f), 'utf8')
        })
      }
      const res = db.prepare('INSERT INTO pub_types (name, description, spec_json, templates_json) VALUES (?, ?, ?, ?)').run(manifest.name, manifest.description || '', JSON.stringify(spec), JSON.stringify(templatesJson))
      return { success: true, id: res.lastInsertRowid }
    }
  }
  return reply.code(400).send({ error: 'no file' })
})

// export pubtype -> zip
app.get('/api/pubtypes/export/:id', async (req, reply) => {
  const { id } = req.params
  const row = db.prepare('SELECT * FROM pub_types WHERE id = ?').get(id)
  if (!row) return reply.code(404).send({ error: 'not found' })
  const tmpDir = path.join(STORAGE_DIR, `export-${Date.now()}-${id}`)
  fs.mkdirSync(tmpDir, { recursive: true })
  const manifest = {
    name: row.name,
    description: row.description,
    spec: 'spec.json',
    templatesDir: 'templates'
  }
  fs.writeFileSync(path.join(tmpDir, 'manifest.json'), JSON.stringify(manifest, null, 2))
  fs.writeFileSync(path.join(tmpDir, 'spec.json'), row.spec_json)
  const templates = row.templates_json ? JSON.parse(row.templates_json) : {}
  const tdir = path.join(tmpDir, 'templates')
  if (!fs.existsSync(tdir)) fs.mkdirSync(tdir)
  Object.entries(templates).forEach(([name, content]) => {
    fs.writeFileSync(path.join(tdir, name), content)
  })
  const zip = new AdmZip()
  zip.addLocalFolder(tmpDir)
  const zipPath = path.join(STORAGE_DIR, `pubtype-export-${id}.zip`)
  zip.writeZip(zipPath)
  reply.header('Content-Type', 'application/zip')
  return fs.createReadStream(zipPath)
})

// simple static generator: render all publications for a pubtype into an output folder
app.post('/api/generate/:pubtypeId', async (req, reply) => {
  const { pubtypeId } = req.params
  const outDir = path.join(STORAGE_DIR, `output-${Date.now()}`)
  fs.mkdirSync(outDir, { recursive: true })
  const pt = db.prepare('SELECT * FROM pub_types WHERE id = ?').get(pubtypeId)
  if (!pt) return reply.code(404).send({ error: 'pub type not found' })
  const templates = pt.templates_json ? JSON.parse(pt.templates_json) : {}
  const listTemplate = templates['list.hbs']
  const detailTemplate = templates['detail.hbs']
  const publications = db.prepare('SELECT * FROM publications WHERE pubtype_id = ?').all(pubtypeId)
  // compile templates
  const compiledDetail = detailTemplate ? Handlebars.compile(detailTemplate) : null
  const compiledList = listTemplate ? Handlebars.compile(listTemplate) : null
  // render details
  publications.forEach(pub => {
    const html = compiledDetail ? compiledDetail({ ...pub, metadata: pub.metadata ? JSON.parse(pub.metadata) : {} }) : `<h1>${pub.title}</h1><div>${pub.body || ''}</div>`
    const slug = pub.slug || `pub-${pub.id}`
    const dir = path.join(outDir, slug)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'index.html'), html)
  })
  // render list
  if (compiledList) {
    const html = compiledList({ items: publications.map(p => ({ ...p, metadata: p.metadata ? JSON.parse(p.metadata) : {} })) })
    fs.writeFileSync(path.join(outDir, 'index.html'), html)
  }
  return { success: true, outDir }
})

// publish endpoint (stub): accepts outDir and simulate upload
app.post('/api/publish', async (req, reply) => {
  const body = await req.body
  const { outDir } = body
  if (!outDir || !fs.existsSync(outDir)) return reply.code(400).send({ error: 'outDir missing or not found' })
  // for now, just return file listing
  function walk(dir) {
    const items = []
    for (const f of fs.readdirSync(dir)) {
      const full = path.join(dir, f)
      const stat = fs.statSync(full)
      if (stat.isDirectory()) {
        items.push(...walk(full))
      } else {
        items.push(path.relative(outDir, full))
      }
    }
    return items
  }
  const list = walk(outDir)
  return { success: true, files: list }
})

// simple publication CRUD
app.post('/api/publications', async (req, reply) => {
  const body = await req.body
  const { title, slug, summary, body: content, pubtypeId, metadata } = body
  const res = db.prepare('INSERT INTO publications (title, slug, summary, body, pubtype_id, metadata) VALUES (?, ?, ?, ?, ?, ?)').run(title, slug, summary || '', content || '', pubtypeId || null, JSON.stringify(metadata || {}))
  const id = res.lastInsertRowid
  const row = db.prepare('SELECT * FROM publications WHERE id = ?').get(id)
  return row
})

app.get('/api/publications', async (req, reply) => {
  const rows = db.prepare('SELECT * FROM publications ORDER BY id DESC').all()
  return rows
})

app.get('/api/publications/:id', async (req, reply) => {
  const { id } = req.params
  const row = db.prepare('SELECT * FROM publications WHERE id = ?').get(id)
  if (!row) return reply.code(404).send({ error: 'not found' })
  return row
})

// start server
app.listen({ port: PORT }, (err, addr) => {
  if (err) throw err
  console.log(`Server listening at ${addr}`)
})

