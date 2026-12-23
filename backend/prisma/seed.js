import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
const db = new PrismaClient()
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) throw new Error('Set ADMIN_PASSWORD (12+ characters)')
await db.user.upsert({ where: { email: ADMIN_EMAIL }, update: {}, create: { email: ADMIN_EMAIL, role: 'SUPER_ADMIN', passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) } })
await db.$disconnect()
