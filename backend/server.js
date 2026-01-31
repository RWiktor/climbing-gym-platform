import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import { usersRouter } from './routes/users.js'
import { passesRouter } from './routes/passes.js'
import { purchasesRouter } from './routes/purchases.js'
import { authRouter } from './routes/auth.js'
import cors from 'cors'
import './db/seedDb.js'

const PORT = process.env.PORT || 8000
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173'

const app = express()
app.use(cors({ origin: CORS_ORIGIN }))
app.use(express.json())

app.use('/api/auth', authRouter)
app.use('/api/users', usersRouter)
app.use('/api/passes', passesRouter)
app.use('/api/purchases', purchasesRouter)

app.use((req, res) => {
  res.status(404).json({ message: 'Brak endpointu' })
})

app.listen(PORT, () => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`Serwer działa na http://localhost:${PORT}`)
  }
})
