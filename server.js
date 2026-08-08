import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import authRoutes from './server/routes/auth.js'
import medicineRoutes from './server/routes/medicines.js'
import patientRoutes from './server/routes/patients.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const port = process.env.PORT || 8080
const distPath = path.join(__dirname, 'dist')

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use(authRoutes)
app.use('/medicines', medicineRoutes)
app.use('/patient', patientRoutes)

app.use(express.static(distPath))

app.get(/.*/, (req, res, next) => {
  if (req.path.startsWith('/medicines') || req.path.startsWith('/patient')) {
    return next()
  }
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(404).send('UI build not found. Run "npm run build" first.')
    }
  })
})

app.listen(port, () => {
  console.log(`MyDoc API + UI listening on http://localhost:${port}`)
})
