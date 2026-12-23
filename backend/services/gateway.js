import express from 'express'
import rateLimit from 'express-rate-limit'
import { createProxyMiddleware } from 'http-proxy-middleware'
const app = express()
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60_000, limit: 10 }))
for (const [path, target] of [['/api/auth', process.env.AUTH_URL], ['/api/clients', process.env.CLIENT_URL]])
  app.use(createProxyMiddleware({ target, pathFilter: path }))
app.listen(4000, () => console.log('gateway on 4000'))
