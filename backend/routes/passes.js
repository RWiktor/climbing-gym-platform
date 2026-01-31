import express from 'express'
import {
  getPasses,
  deletePass,
  addPass,
  getPass,
  updatePass,
  getActivePasses,
} from '../controllers/passesController.js'
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware.js'

export const passesRouter = express.Router()

passesRouter.get('/', getPasses)
passesRouter.get('/active', getActivePasses)
passesRouter.get('/:id', getPass)

passesRouter.post('/', authenticateToken, requireAdmin, addPass)
passesRouter.put('/:id', authenticateToken, requireAdmin, updatePass)
passesRouter.delete('/:id', authenticateToken, requireAdmin, deletePass)
