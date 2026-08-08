import { Router } from 'express'
import db, { mapPatient } from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

function getVisitMedicines(phId) {
  return db
    .prepare(
      `SELECT m.id, m.name, m.bottle_code, m.manufacturer, m.potency
       FROM visit_medicines vm
       INNER JOIN medicines m ON m.id = vm.medicine_id
       WHERE vm.ph_id = ?
       ORDER BY m.name COLLATE NOCASE`
    )
    .all(phId)
}

function getPatientHistory(patientId) {
  const rows = db
    .prepare(
      `SELECT ph_id, patient_id, date_of_visit, ailment_details, patient_response
       FROM patient_history
       WHERE patient_id = ?
       ORDER BY date_of_visit DESC, ph_id DESC`
    )
    .all(patientId)

  return rows.map((row) => ({
    ...row,
    prescribed_medicines: getVisitMedicines(row.ph_id),
  }))
}

function normalizeMedicineIds(input) {
  if (!Array.isArray(input)) return []

  const ids = input
    .map((item) => {
      if (item == null) return null
      if (typeof item === 'object') {
        return Number(item.id ?? item.medicine_id ?? item.med_id)
      }
      return Number(item)
    })
    .filter((id) => Number.isInteger(id) && id > 0)

  return [...new Set(ids)]
}

function setVisitMedicines(phId, medicinesInput) {
  const medicineIds = normalizeMedicineIds(medicinesInput)

  const replace = db.transaction((ids) => {
    db.prepare('DELETE FROM visit_medicines WHERE ph_id = ?').run(phId)

    const insert = db.prepare(
      `INSERT OR IGNORE INTO visit_medicines (ph_id, medicine_id) VALUES (?, ?)`
    )

    for (const medicineId of ids) {
      const exists = db.prepare('SELECT id FROM medicines WHERE id = ?').get(medicineId)
      if (exists) {
        insert.run(phId, medicineId)
      }
    }
  })

  replace(medicineIds)
  return getVisitMedicines(phId)
}

function mapVisit(row) {
  if (!row) return null
  return {
    ...row,
    prescribed_medicines: getVisitMedicines(row.ph_id),
  }
}

router.get('/list', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT id, name, address, age, gender, contact_number, details, is_first_visit
       FROM patients
       ORDER BY name COLLATE NOCASE`
    )
    .all()
  res.json(rows.map(mapPatient))
})

router.get('/view/:id', (req, res) => {
  const row = db
    .prepare(
      `SELECT id, name, address, age, gender, contact_number, details, is_first_visit
       FROM patients
       WHERE id = ?`
    )
    .get(Number(req.params.id))

  if (!row) {
    return res.status(404).send('Patient not found')
  }

  return res.json({
    ...mapPatient(row),
    patientHistory: getPatientHistory(row.id),
  })
})

router.get('/edit/:id', (req, res) => {
  const row = db
    .prepare(
      `SELECT id, name, address, age, gender, contact_number, details, is_first_visit
       FROM patients
       WHERE id = ?`
    )
    .get(Number(req.params.id))

  if (!row) {
    return res.status(404).send('Patient not found')
  }

  return res.json(mapPatient(row))
})

router.post('/add', (req, res) => {
  const body = req.body || {}
  if (!body.name) {
    return res.status(400).send('Patient name is required')
  }

  const result = db
    .prepare(
      `INSERT INTO patients
        (name, address, age, gender, contact_number, details, is_first_visit)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      body.name,
      body.address ?? null,
      body.age != null && body.age !== '' ? Number(body.age) : null,
      body.gender ?? null,
      body.contact_number ?? null,
      body.details ?? null,
      body.is_first_visit ?? 'Y'
    )

  const created = db
    .prepare(
      `SELECT id, name, address, age, gender, contact_number, details, is_first_visit
       FROM patients WHERE id = ?`
    )
    .get(result.lastInsertRowid)

  return res.status(201).json(mapPatient(created))
})

router.post('/edit', (req, res) => {
  const body = req.body || {}
  const id = Number(body.id)
  if (!id) {
    return res.status(400).send('Patient id is required')
  }

  const existing = db.prepare('SELECT id FROM patients WHERE id = ?').get(id)
  if (!existing) {
    return res.status(404).send('Patient not found')
  }

  db.prepare(
    `UPDATE patients SET
      name = ?,
      address = ?,
      age = ?,
      gender = ?,
      contact_number = ?,
      details = ?,
      is_first_visit = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    body.name,
    body.address ?? null,
    body.age != null && body.age !== '' ? Number(body.age) : null,
    body.gender ?? null,
    body.contact_number ?? null,
    body.details ?? null,
    body.is_first_visit ?? 'Y',
    id
  )

  const updated = db
    .prepare(
      `SELECT id, name, address, age, gender, contact_number, details, is_first_visit
       FROM patients WHERE id = ?`
    )
    .get(id)

  return res.json(mapPatient(updated))
})

router.get('/delete/:id', (req, res) => {
  const id = Number(req.params.id)
  const existing = db.prepare('SELECT id FROM patients WHERE id = ?').get(id)
  if (!existing) {
    return res.status(404).send('Patient not found')
  }

  db.prepare('DELETE FROM patients WHERE id = ?').run(id)
  return res.json({ success: true })
})

router.post('/history/add', (req, res) => {
  const body = req.body || {}
  const patientId = Number(body.patient_id)
  if (!patientId) {
    return res.status(400).send('patient_id is required')
  }

  const patient = db.prepare('SELECT id FROM patients WHERE id = ?').get(patientId)
  if (!patient) {
    return res.status(404).send('Patient not found')
  }

  const createVisit = db.transaction(() => {
    const result = db
      .prepare(
        `INSERT INTO patient_history
          (patient_id, date_of_visit, ailment_details, patient_response)
         VALUES (?, ?, ?, ?)`
      )
      .run(
        patientId,
        body.date_of_visit || new Date().toISOString().substr(0, 10),
        body.ailment_details ?? null,
        body.patient_response ?? null
      )

    const medicinesInput = body.prescribed_medicines ?? body.medicines ?? []
    setVisitMedicines(result.lastInsertRowid, medicinesInput)

    return result.lastInsertRowid
  })

  const phId = createVisit()
  const created = db
    .prepare(
      `SELECT ph_id, patient_id, date_of_visit, ailment_details, patient_response
       FROM patient_history WHERE ph_id = ?`
    )
    .get(phId)

  return res.status(201).json(mapVisit(created))
})

router.post('/history/edit', (req, res) => {
  const body = req.body || {}
  const phId = Number(body.id || body.ph_id)
  if (!phId) {
    return res.status(400).send('Visit id is required')
  }

  const existing = db.prepare('SELECT ph_id FROM patient_history WHERE ph_id = ?').get(phId)
  if (!existing) {
    return res.status(404).send('Visit not found')
  }

  const updateVisit = db.transaction(() => {
    db.prepare(
      `UPDATE patient_history SET
        date_of_visit = ?,
        ailment_details = ?,
        patient_response = ?,
        updated_at = datetime('now')
       WHERE ph_id = ?`
    ).run(
      body.date_of_visit || new Date().toISOString().substr(0, 10),
      body.ailment_details ?? null,
      body.patient_response ?? null,
      phId
    )

    if (
      Object.prototype.hasOwnProperty.call(body, 'prescribed_medicines') ||
      Object.prototype.hasOwnProperty.call(body, 'medicines')
    ) {
      setVisitMedicines(phId, body.prescribed_medicines ?? body.medicines ?? [])
    }
  })

  updateVisit()

  const updated = db
    .prepare(
      `SELECT ph_id, patient_id, date_of_visit, ailment_details, patient_response
       FROM patient_history WHERE ph_id = ?`
    )
    .get(phId)

  return res.json(mapVisit(updated))
})

export default router
