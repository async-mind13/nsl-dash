import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { db, auth, audit, start } from '../shared/index.js'
const creds = z.object({ email: z.string().email(), password: z.string().min(1).max(72) })
const newUser = creds.extend({ password: z.string().min(12).max(72), role: z.enum(['ADMIN','HR_MANAGER','VERIFICATION_OFFICER','FIELD_MANAGER','FIELD_EMPLOYEE']) })
start(4001, app => {
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = creds.parse(req.body)
    const user = await db.user.findUnique({ where: { email } })
    if (!user?.active || !await bcrypt.compare(password, user.passwordHash)) return res.status(401).json({ error: 'Email or password is incorrect' })
    await audit(user.id, 'LOGIN', user.id)
    res.json({ token: jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '30m' }), user: { id: user.id, email, role: user.role } })
  })
  app.get('/api/auth/me', auth(), (req, res) => res.json({ id: req.user.id, email: req.user.email, role: req.user.role }))
  app.post('/api/auth/users', auth('ADMIN'), async (req, res) => {
    const { email, password, role } = newUser.parse(req.body)
    if (role === 'ADMIN' && req.user.role !== 'SUPER_ADMIN') return res.status(403).json({ error: 'Only a Super Admin can add admins' })
    const user = await db.user.create({ data: { email, role, passwordHash: await bcrypt.hash(password, 12) } })
    await audit(req.user.id, 'USER_CREATED', user.id)
    res.status(201).json({ id: user.id, email, role })
  })
})
