import { Router } from 'express'
import db, { fromBool, mapMedicine } from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

router.get('/list', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT id, name, bottle_code, manufacturer, potency, stock_size, used_for, otherInfo,
              is_in_stock, is_available
       FROM medicines
       ORDER BY name COLLATE NOCASE`
    )
    .all()
  res.json(rows.map(mapMedicine))
})

router.get('/view/:id', (req, res) => {
  const row = db
    .prepare(
      `SELECT id, name, bottle_code, manufacturer, potency, stock_size, used_for, otherInfo,
              is_in_stock, is_available
       FROM medicines
       WHERE id = ?`
    )
    .get(Number(req.params.id))

  if (!row) {
    return res.status(404).send('Medicine not found')
  }

  return res.json(mapMedicine(row))
})

router.post('/add', (req, res) => {
  const body = req.body || {}
  if (!body.name) {
    return res.status(400).send('Medicine name is required')
  }

  const result = db
    .prepare(
      `INSERT INTO medicines
        (name, bottle_code, manufacturer, potency, stock_size, used_for, otherInfo, is_in_stock, is_available)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      body.name,
      body.bottle_code ?? null,
      body.manufacturer ?? null,
      body.potency != null ? String(body.potency) : null,
      body.stock_size ?? '30 ml',
      body.used_for ?? null,
      body.otherInfo ?? null,
      fromBool(body.is_in_stock ?? true),
      fromBool(body.is_available ?? true)
    )

  const created = db
    .prepare(
      `SELECT id, name, bottle_code, manufacturer, potency, stock_size, used_for, otherInfo,
              is_in_stock, is_available
       FROM medicines WHERE id = ?`
    )
    .get(result.lastInsertRowid)

  return res.status(201).json(mapMedicine(created))
})

router.post('/edit', (req, res) => {
  const body = req.body || {}
  const id = Number(body.id)
  if (!id) {
    return res.status(400).send('Medicine id is required')
  }

  const existing = db.prepare('SELECT id FROM medicines WHERE id = ?').get(id)
  if (!existing) {
    return res.status(404).send('Medicine not found')
  }

  db.prepare(
    `UPDATE medicines SET
      name = ?,
      bottle_code = ?,
      manufacturer = ?,
      potency = ?,
      stock_size = ?,
      used_for = ?,
      otherInfo = ?,
      is_in_stock = ?,
      is_available = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    body.name,
    body.bottle_code ?? null,
    body.manufacturer ?? null,
    body.potency != null ? String(body.potency) : null,
    body.stock_size ?? null,
    body.used_for ?? null,
    body.otherInfo ?? null,
    fromBool(body.is_in_stock),
    fromBool(body.is_available ?? true),
    id
  )

  const updated = db
    .prepare(
      `SELECT id, name, bottle_code, manufacturer, potency, stock_size, used_for, otherInfo,
              is_in_stock, is_available
       FROM medicines WHERE id = ?`
    )
    .get(id)

  return res.json(mapMedicine(updated))
})

router.get('/delete/:id', (req, res) => {
  const id = Number(req.params.id)
  const existing = db.prepare('SELECT id FROM medicines WHERE id = ?').get(id)
  if (!existing) {
    return res.status(404).send('Medicine not found')
  }

  db.prepare('DELETE FROM medicines WHERE id = ?').run(id)
  return res.json({ success: true })
})

export default router
