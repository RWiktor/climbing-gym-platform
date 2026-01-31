import express from 'express'
import { login, register, getMe } from '../controllers/authController.js'
import { authenticateToken } from '../middleware/authMiddleware.js'

export const authRouter = express.Router()

authRouter.post('/login', login)
authRouter.post('/register', register)
authRouter.get('/me', authenticateToken, getMe)
