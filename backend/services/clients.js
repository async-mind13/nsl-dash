import crypto from 'node:crypto'
import { z } from 'zod'
import { Queue } from 'bullmq'
import { S3Client, HeadObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'
import { createPresignedPost } from '@aws-sdk/s3-presigned-post'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { db, auth, audit, encrypt, decrypt, start } from '../shared/index.js'
const s3 = new S3Client({ region: process.env.AWS_REGION })
const Bucket = process.env.S3_BUCKET
const queue = new Queue('events', { connection: { url: process.env.REDIS_URL } })
const staff = ['ADMIN','VERIFICATION_OFFICER','FIELD_MANAGER','FIELD_EMPLOYEE']
const input = z.object({ name: z.string().min(2).max(100), mobile: z.string().regex(/^[6-9]\d{9}$/), city: z.string().min(2), loanType: z.enum(['Personal','Home','Business','Vehicle']), amount: z.number().int().positive().max(1e9), pan: z.string().regex(/^[A-Z]{5}\d{4}[A-Z]$/), aadhaar: z.string().regex(/^\d{12}$/) })
const view = ({ panEnc, aadhaarEnc, ...c }) => ({ ...c, clientId: `CL-${1000 + c.code}`, pan: '••••' + decrypt(panEnc).slice(-4), aadhaar: '••••' + decrypt(aadhaarEnc).slice(-4) })
const own = user => user.role === 'FIELD_EMPLOYEE' ? { createdById: user.id } : {}
const find = async req => {
  const client = await db.client.findFirst({ where: { id: req.params.id, ...own(req.user) } })
  if (!client) throw Object.assign(new Error(), { status: 404 })
  return client
}
start(4002, app => {
  app.get('/api/clients', auth(...staff), async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const where = { ...own(req.user), ...(req.query.q && { name: { contains: String(req.query.q), mode: 'insensitive' } }) }
    const [rows, total] = await Promise.all([db.client.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * 20, take: 20 }), db.client.count({ where })])
    res.json({ rows: rows.map(view), total, page })
  })
  app.post('/api/clients', auth('ADMIN','FIELD_EMPLOYEE'), async (req, res) => {
    const { pan, aadhaar, ...data } = input.parse(req.body)
    const client = await db.client.create({ data: { ...data, panEnc: encrypt(pan), aadhaarEnc: encrypt(aadhaar), createdById: req.user.id } })
    await audit(req.user.id, 'CLIENT_CREATED', client.id)
    await queue.add('client.registered', { code: client.code })
    res.status(201).json(view(client))
  })
  app.patch('/api/clients/:id/status', auth('ADMIN','VERIFICATION_OFFICER'), async (req, res) => {
    const { status } = z.object({ status: z.enum(['VERIFIED','REJECTED']) }).parse(req.body)
    const { count } = await db.client.updateMany({ where: { id: req.params.id, status: 'PENDING_VERIFICATION' }, data: { status } })
    if (!count) return res.status(409).json({ error: 'Client is not pending verification' })
    await audit(req.user.id, `CLIENT_${status}`, req.params.id)
    res.json({ status })
  })
  app.post('/api/clients/:id/documents', auth('ADMIN','FIELD_EMPLOYEE'), async (req, res) => {
    const { type, contentType } = z.object({ type: z.enum(['PAN','AADHAAR','ADDRESS','INCOME','BANK','PHOTO','OTHER']), contentType: z.enum(['application/pdf','image/jpeg','image/png']) }).parse(req.body)
    const client = await find(req)
    const key = `clients/${client.id}/${crypto.randomUUID()}`
    const doc = await db.document.create({ data: { clientId: client.id, type, key } })
    const upload = await createPresignedPost(s3, { Bucket, Key: key, Fields: { 'Content-Type': contentType }, Conditions: [['content-length-range', 1, 5_000_000]], Expires: 120 })
    res.status(201).json({ documentId: doc.id, upload })
  })
  app.post('/api/clients/:id/documents/:docId/confirm', auth('ADMIN','FIELD_EMPLOYEE'), async (req, res) => {
    const client = await find(req)
    const doc = await db.document.findFirstOrThrow({ where: { id: req.params.docId, clientId: client.id } })
    await s3.send(new HeadObjectCommand({ Bucket, Key: doc.key }))
    await db.document.update({ where: { id: doc.id }, data: { uploaded: true } })
    await audit(req.user.id, 'DOCUMENT_UPLOADED', doc.id)
    res.json({ ok: true })
  })
  app.get('/api/clients/:id/documents/:docId', auth('ADMIN','VERIFICATION_OFFICER'), async (req, res) => {
    const doc = await db.document.findFirst({ where: { id: req.params.docId, clientId: req.params.id, uploaded: true } })
    if (!doc) return res.status(404).json({ error: 'Not found' })
    await audit(req.user.id, 'DOCUMENT_VIEWED', doc.id)
    res.json({ url: await getSignedUrl(s3, new GetObjectCommand({ Bucket, Key: doc.key }), { expiresIn: 60 }) })
  })
})
