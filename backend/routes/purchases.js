import express from 'express'
import {
  getPurchases,
  addPurchase,
  deletePurchase,
  getPurchase,
  updatePurchase,
} from '../controllers/purchasesController.js'
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware.js'

export const purchasesRouter = express.Router()

purchasesRouter.get('/', authenticateToken, requireAdmin, getPurchases)
purchasesRouter.get('/:id', authenticateToken, getPurchase)
purchasesRouter.post('/', authenticateToken, addPurchase)
purchasesRouter.put('/:id', authenticateToken, updatePurchase)
purchasesRouter.delete('/:id', authenticateToken, requireAdmin, deletePurchase)
