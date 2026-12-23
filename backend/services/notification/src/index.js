import { Worker } from 'bullmq'
// Email and SMS sending will go here.
new Worker('notifications', async job => console.log(job.name, job.data.clientId), { connection: { url: process.env.REDIS_URL } })
console.log('notification worker ready')
