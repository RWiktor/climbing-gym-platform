import db from '../db/db.js'
import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'
import validator from 'validator'
import dotenv from 'dotenv'

dotenv.config()

const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET nie jest ustawiony w zmiennych środowiskowych')
}

export async function login(req, res) {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Email i hasło są wymagane.' })
  }

  try {
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)

    if (!user) {
      return res.status(401).json({ message: 'Nieprawidłowy email lub hasło.' })
    }

    const isValidPassword = await bcryptjs.compare(password, user.password_hash)

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Nieprawidłowy email lub hasło.' })
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
      expiresIn: '7d',
    })

    res.json({
      message: 'Logowanie pomyślne.',
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
      },
    })
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas logowania.' })
  }
}

export async function register(req, res) {
  const { email, password, first_name, last_name } = req.body

  if (!email || !password || !first_name || !last_name) {
    return res.status(400).json({ message: 'Wszystkie pola są wymagane: email, hasło, imię, nazwisko.' })
  }

  if (!validator.isEmail(email)) {
    return res.status(400).json({ message: 'Nieprawidłowy format emaila.' })
  }

  const trimmedFirstName = first_name.trim()
  const trimmedLastName = last_name.trim()

  if (trimmedFirstName.length < 2 || trimmedFirstName.length > 50) {
    return res.status(400).json({ message: 'Imię musi mieć od 2 do 50 znaków.' })
  }

  if (trimmedLastName.length < 2 || trimmedLastName.length > 50) {
    return res.status(400).json({ message: 'Nazwisko musi mieć od 2 do 50 znaków.' })
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Hasło musi mieć minimum 6 znaków.' })
  }

  try {
    if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
      return res.status(409).json({ message: 'Użytkownik z tym emailem już istnieje.' })
    }

    const password_hash = await bcryptjs.hash(password, 10)
    const stmt = db.prepare(
      'INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES (?, ?, ?, ?, ?)'
    )
    const result = stmt.run(email, password_hash, trimmedFirstName, trimmedLastName, 'user')

    const newUser = {
      id: result.lastInsertRowid,
      email,
      first_name: trimmedFirstName,
      last_name: trimmedLastName,
      role: 'user',
    }

    const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, JWT_SECRET, {
      expiresIn: '7d',
    })

    res.status(201).json({
      message: 'Rejestracja pomyślna.',
      token,
      user: newUser,
    })
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas rejestracji.' })
  }
}

export function getMe(req, res) {
  const userId = req.user.id
  const user = db
    .prepare('SELECT id, email, first_name, last_name, role, created_at FROM users WHERE id = ?')
    .get(userId)

  if (!user) {
    return res.status(404).json({ message: 'Użytkownik nie znaleziony.' })
  }

  res.json(user)
}
