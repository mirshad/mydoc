import { Router } from 'express'
import bcrypt from 'bcryptjs'
import db from '../db.js'
import { signAccessToken } from '../middleware/auth.js'

const router = Router()

router.post('/login', (req, res) => {
  const username = req.body?.UserName || req.body?.username || req.body?.name
  const password = req.body?.Password || req.body?.password

  if (!username || !password) {
    return res.status(400).send('Username and password are required')
  }

  const user = db
    .prepare('SELECT id, username, password_hash, client_id, client_secret FROM users WHERE username = ?')
    .get(String(username).trim())

  if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
    return res.status(401).send('Invalid username or password')
  }

  return res.json({
    clientId: user.client_id,
    clientSecret: user.client_secret,
  })
})

router.post('/token', (req, res) => {
  const clientId = req.body?.ClientId || req.body?.clientId || req.body?.client_id
  const clientSecret = req.body?.ClientSecret || req.body?.clientSecret || req.body?.client_secret

  if (!clientId || !clientSecret) {
    return res.status(400).send('ClientId and ClientSecret are required')
  }

  const user = db
    .prepare('SELECT id, username, client_id, client_secret FROM users WHERE client_id = ?')
    .get(String(clientId))

  if (!user || user.client_secret !== String(clientSecret)) {
    return res.status(401).send('Invalid client credentials')
  }

  const accessToken = signAccessToken({
    sub: user.id,
    username: user.username,
    client_id: user.client_id,
  })

  return res.json({
    access_token: accessToken,
    token_type: 'Bearer',
    client_id: user.client_id,
    expires_in: process.env.JWT_EXPIRES_IN || '12h',
  })
})

export default router
