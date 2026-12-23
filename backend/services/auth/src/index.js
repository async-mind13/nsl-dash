import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { authenticate, allow, errorHandler } from 'shared'
import prisma from '../generated/index.js'
const db = new prisma.PrismaClient()
const { JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
if (!JWT_SECRET || JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be 32+ characters')
if (!await db.user.count()) {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) throw new Error('Set ADMIN_EMAIL and a 12+ character ADMIN_PASSWORD')
  await db.user.create({ data: { email: ADMIN_EMAIL.toLowerCase(), passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12), role: 'SUPER_ADMIN' } })
}
const app = express()
app.use(express.json({ limit: '20kb' }))
const credentials = z.object({ email: z.string().email().toLowerCase(), password: z.string().min(1).max(72) })
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = credentials.parse(req.body)
  const user = await db.user.findUnique({ where: { email } })
  if (!user?.active || !await bcrypt.compare(password, user.passwordHash)) return res.status(401).json({ message: 'Email or password is incorrect' })
  const token = jwt.sign({ sub: String(user.id), role: user.role }, JWT_SECRET, { expiresIn: '30m' })
  res.json({ token, user: { email: user.email, role: user.role } })
})
app.post('/api/auth/users', authenticate, allow('user:create'), async (req, res) => {
  const data = credentials.extend({ password: z.string().min(12).max(72), role: z.enum(['ADMIN','HR_MANAGER','VERIFICATION_OFFICER','FIELD_MANAGER','FIELD_EMPLOYEE']) }).parse(req.body)
  const user = await db.user.create({ data: { email: data.email, role: data.role, passwordHash: await bcrypt.hash(data.password, 12) } })
  res.status(201).json({ id: user.id, email: user.email, role: user.role })
})
app.use(errorHandler)
app.listen(4001, '127.0.0.1', () => console.log('auth on 4001'))
