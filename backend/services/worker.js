import { Worker } from 'bullmq'
import { PrismaClient } from '@prisma/client'
const db = new PrismaClient()
new Worker('events', async job => {
  if (job.name === 'client.registered') await db.notification.create({ data: { message: `CL-${1000 + job.data.code} is waiting for verification` } })
}, { connection: { url: process.env.REDIS_URL } })
