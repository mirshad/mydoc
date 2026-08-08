import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'mydoc-dev-secret-change-me'

export function getJwtSecret() {
  return JWT_SECRET
}

export function signAccessToken(payload, options = {}) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '12h',
    ...options,
  })
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const [scheme, token] = header.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).send('Unauthorized')
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET)
    return next()
  } catch {
    return res.status(401).send('Unauthorized')
  }
}
