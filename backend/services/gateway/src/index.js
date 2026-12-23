import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { createProxyMiddleware } from 'http-proxy-middleware'
const app = express()
app.use(helmet(), cors({ origin: process.env.WEB_ORIGIN }))
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60_000, limit: 10 }))
app.use(createProxyMiddleware({ target: 'http://127.0.0.1:4001', pathFilter: '/api/auth' }))
app.use(createProxyMiddleware({ target: 'http://127.0.0.1:4002', pathFilter: '/api/clients' }))
app.listen(4000, () => console.log('gateway on 4000'))
