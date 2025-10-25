import Fastify from 'fastify'
import multipart from '@fastify/multipart'
import { PrismaClient } from '@prisma/client'
import path from 'path'
import fs from 'fs'
import registerPubtypesRoutes from './routes/pubtypes.js'

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 4000

// ensure storage and data dirs exist
const DATA_DIR = path.join(process.cwd(), 'data')
const STORAGE_DIR = path.join(process.cwd(), 'storage')
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
if (!fs.existsSync(STORAGE_DIR)) fs.mkdirSync(STORAGE_DIR, { recursive: true })

const prisma = new PrismaClient()
const app = Fastify({ logger: true })
app.register(multipart)

// register routes
await registerPubtypesRoutes(app, prisma)

// basic health
app.get('/api/health', async () => ({ status: 'ok' }))

app.listen({ port: PORT }).then(() => {
  app.log.info(`Server listening on ${PORT}`)
}).catch(err => {
  console.error(err)
  process.exit(1)
})
