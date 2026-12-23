import express from 'express'
import { z } from 'zod'
import { Queue } from 'bullmq'
import { authenticate, allow, errorHandler } from 'shared'
import prisma from '../generated/index.js'
const db = new prisma.PrismaClient()
const queue = new Queue('notifications', { connection: { url: process.env.REDIS_URL } })
const publish = (event, clientId) => queue.add(event, { clientId }, { removeOnComplete: 100 }).catch(() => console.error('queue unavailable'))
const app = express()
app.use(express.json({ limit: '20kb' }), authenticate)
const scope = user => user.role === 'FIELD_EMPLOYEE' ? { createdBy: user.sub } : {}
const view = ({ panLast4, aadhaarLast4, ...c }) => ({ ...c, code: `CL-${1000 + c.id}`, pan: `••••${panLast4}`, aadhaar: `•••• •••• ${aadhaarLast4}` })
app.get('/api/clients', allow('client:read'), async (req, res) => {
  const { q, status, page } = z.object({ q: z.string().default(''), status: z.string().optional(), page: z.coerce.number().int().min(1).default(1) }).parse(req.query)
  const where = { ...scope(req.user), status, OR: [{ name: { contains: q, mode: 'insensitive' } }, { city: { contains: q, mode: 'insensitive' } }] }
  const [items, total] = await Promise.all([db.client.findMany({ where, orderBy: { id: 'desc' }, skip: (page - 1) * 10, take: 10 }), db.client.count({ where })])
  res.json({ items: items.map(view), total, page })
})
const input = z.object({ name: z.string().trim().min(2), mobile: z.string().regex(/^[6-9]\d{9}$/), city: z.string().min(2), loanType: z.enum(['Personal','Home','Business','Vehicle']), amount: z.number().int().positive().max(2_000_000_000), pan: z.string().regex(/^[A-Z]{5}\d{4}[A-Z]$/), aadhaar: z.string().regex(/^\d{12}$/) })
app.post('/api/clients', allow('client:create'), async (req, res) => {
  const { pan, aadhaar, ...data } = input.parse(req.body)
  const client = await db.$transaction(async tx => {
    const c = await tx.client.create({ data: { ...data, panLast4: pan.slice(-4), aadhaarLast4: aadhaar.slice(-4), createdBy: req.user.sub } })
    await tx.auditLog.create({ data: { clientId: c.id, action: 'CREATED', userId: req.user.sub } })
    return c
  })
  publish('client.created', client.id)
  res.status(201).json(view(client))
})
app.patch('/api/clients/:id/status', allow('client:verify'), async (req, res) => {
  const id = z.coerce.number().int().positive().parse(req.params.id)
  const { status } = z.object({ status: z.enum(['VERIFIED','REJECTED','INCOMPLETE']) }).parse(req.body)
  const { count } = await db.client.updateMany({ where: { id, status: 'PENDING_VERIFICATION' }, data: { status } })
  if (!count) return res.status(409).json({ message: 'Client is not awaiting verification' })
  await db.auditLog.create({ data: { clientId: id, action: status, userId: req.user.sub } })
  publish('client.status', id)
  res.json({ id, status })
})
app.use(errorHandler)
app.listen(4002, '127.0.0.1', () => console.log('client on 4002'))
