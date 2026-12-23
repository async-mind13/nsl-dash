import jwt from 'jsonwebtoken'
import { ZodError } from 'zod'
const permissions = {
  SUPER_ADMIN: ['*'],
  ADMIN: ['client:read','client:create','client:verify'],
  VERIFICATION_OFFICER: ['client:read','client:verify'],
  FIELD_MANAGER: ['client:read'],
  FIELD_EMPLOYEE: ['client:read','client:create'],
  HR_MANAGER: [],
}
export function authenticate(req, res, next) {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET, { algorithms: ['HS256'] })
    next()
  } catch { res.status(401).json({ message: 'Sign in again' }) }
}
export const allow = permission => (req, res, next) => {
  const own = permissions[req.user.role] ?? []
  own.includes('*') || own.includes(permission) ? next() : res.status(403).json({ message: 'You do not have access' })
}
export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) return res.status(400).json({ message: 'Check the highlighted fields', errors: err.flatten().fieldErrors })
  if (err.code === 'P2002') return res.status(409).json({ message: 'This record already exists' })
  console.error(err.name, err.code ?? '') // never log request data
  res.status(500).json({ message: 'Something went wrong' })
}
