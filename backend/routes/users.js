import express from 'express'
import { getUsers, deleteUser, createUser, getUser, updateUser, getMyProfile, getUserPass, changePassword } from '../controllers/usersController.js'
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware.js'

export const usersRouter = express.Router()

usersRouter.get('/me/profile', authenticateToken, getMyProfile)
usersRouter.put('/me/password', authenticateToken, changePassword)

usersRouter.use(authenticateToken, requireAdmin)

usersRouter.get('/getpass/:id', getUserPass)

usersRouter.get('/', getUsers)
usersRouter.get('/:id', getUser)
usersRouter.post('/', createUser)
usersRouter.put('/:id', updateUser)
usersRouter.delete('/:id', deleteUser)
