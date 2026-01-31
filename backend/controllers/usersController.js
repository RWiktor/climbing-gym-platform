import db from '../db/db.js'
import bcryptjs from 'bcryptjs'
import validator from 'validator'

export async function changePassword(req, res) {
  const userId = req.user.id
  const { current_password, new_password } = req.body

  if (!current_password || !new_password) {
    return res.status(400).json({ message: 'Obecne hasło i nowe hasło są wymagane.' })
  }

  if (new_password.length < 6) {
    return res.status(400).json({ message: 'Nowe hasło musi mieć minimum 6 znaków.' })
  }

  try {
    const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId)
    if (!user) {
      return res.status(404).json({ message: 'Użytkownik nie znaleziony.' })
    }

    const isValidPassword = await bcryptjs.compare(current_password, user.password_hash)
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Nieprawidłowe obecne hasło.' })
    }

    const newPasswordHash = await bcryptjs.hash(new_password, 10)
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newPasswordHash, userId)

    res.json({ message: 'Hasło zostało zmienione pomyślnie.' })
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas zmiany hasła.' })
  }
}

export function getUsers(req, res) {
  const page = parseInt(req.query.page) || 1
  
  if (page < 1 || isNaN(page)) {
    return res.status(400).json({ message: 'Nieprawidłowy numer strony.' })
  }
  
  const limit = 5
  const offset = (page - 1) * limit

  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count
  const users = db.prepare('SELECT * FROM users LIMIT ? OFFSET ?').all(limit, offset)

  res.json({
    users,
    currentPage: page,
    totalPages: Math.ceil(totalUsers / limit),
    totalUsers,
  })
}

export function getUser(req, res) {
  const userId = req.params.id
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId)

  if (!user) {
    return res.status(404).json({ message: 'Użytkownik o podanym ID nie istnieje.' })
  }

  res.json(user)
}

export async function createUser(req, res) {
  const { email, password, first_name, last_name, role } = req.body

  if (!email || !password || !first_name || !last_name || !role) {
    return res.status(400).json({ message: 'Wszystkie pola są wymagane: email, hasło, imię, nazwisko, rola.' })
  }

  if (role !== 'user' && role !== 'admin') {
    return res.status(400).json({ message: "Rola musi być 'user' lub 'admin'." })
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
    stmt.run(email, password_hash, trimmedFirstName, trimmedLastName, role)

    res.status(201).json({ message: 'Użytkownik został utworzony pomyślnie.' })
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas tworzenia użytkownika.' })
  }
}

export async function updateUser(req, res) {
  const userId = req.params.id
  const { email, password, first_name, last_name, role } = req.body

  if (!userId || isNaN(userId)) {
    return res.status(400).json({ message: 'Nieprawidłowy ID użytkownika.' })
  }

  try {
    const existingUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId)
    if (!existingUser) {
      return res.status(404).json({ message: 'Użytkownik o podanym ID nie istnieje.' })
    }

    if (role && role !== 'user' && role !== 'admin') {
      return res.status(400).json({ message: "Rola musi być 'user' lub 'admin'." })
    }

    if (email && email !== existingUser.email) {
      if (!validator.isEmail(email)) {
        return res.status(400).json({ message: 'Nieprawidłowy format emaila.' })
      }
      if (db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').get(email, userId)) {
        return res.status(409).json({ message: 'Użytkownik z tym emailem już istnieje.' })
      }
    }

    if (first_name) {
      const trimmedFirstName = first_name.trim()
      if (trimmedFirstName.length < 2 || trimmedFirstName.length > 50) {
        return res.status(400).json({ message: 'Imię musi mieć od 2 do 50 znaków.' })
      }
    }

    if (last_name) {
      const trimmedLastName = last_name.trim()
      if (trimmedLastName.length < 2 || trimmedLastName.length > 50) {
        return res.status(400).json({ message: 'Nazwisko musi mieć od 2 do 50 znaków.' })
      }
    }

    if (password && password.length < 6) {
      return res.status(400).json({ message: 'Hasło musi mieć minimum 6 znaków.' })
    }

    const updateData = {
      email: email || existingUser.email,
      first_name: first_name ? first_name.trim() : existingUser.first_name,
      last_name: last_name ? last_name.trim() : existingUser.last_name,
      role: role || existingUser.role,
    }

    if (password) {
      const password_hash = await bcryptjs.hash(password, 10)
      db.prepare(
        'UPDATE users SET email = ?, password_hash = ?, first_name = ?, last_name = ?, role = ? WHERE id = ?'
      ).run(updateData.email, password_hash, updateData.first_name, updateData.last_name, updateData.role, userId)
    } else {
      db.prepare('UPDATE users SET email = ?, first_name = ?, last_name = ?, role = ? WHERE id = ?').run(
        updateData.email,
        updateData.first_name,
        updateData.last_name,
        updateData.role,
        userId
      )
    }

    res.json({ message: 'Użytkownik został zaktualizowany pomyślnie.' })
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas aktualizacji użytkownika.' })
  }
}

export function deleteUser(req, res) {
  const userId = req.params.id
  const loggedInUserId = req.user.id

  if (!userId || isNaN(userId)) {
    return res.status(400).json({ message: 'Nieprawidłowy ID użytkownika.' })
  }

  if (parseInt(userId) === loggedInUserId) {
    return res.status(403).json({ message: 'Nie możesz usunąć swojego własnego konta.' })
  }

  try {
    const stmt = db.prepare('DELETE FROM users WHERE id = ?').run(userId)
    if (stmt.changes > 0) {
      res.status(200).json({ message: `Użytkownik o ID ${userId} został usunięty.` })
    } else {
      res.status(404).json({ message: `Użytkownik o ID ${userId} nie istnieje.` })
    }
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas usuwania użytkownika.' })
  }
}

export function getMyProfile(req, res) {
  const userId = req.user.id

  try {
    const user = db
      .prepare('SELECT id, email, first_name, last_name, role, created_at FROM users WHERE id = ?')
      .get(userId)

    if (!user) {
      return res.status(404).json({ message: 'Użytkownik nie znaleziony.' })
    }

    const today = new Date().toISOString().split('T')[0]
    const activePurchase = db
      .prepare(
        `
        SELECT 
          p.*,
          ps.name as pass_name,
          ps.price as pass_price,
          ps.duration_days as pass_duration_days
        FROM purchases p
        INNER JOIN passes ps ON p.pass_id = ps.id
        WHERE p.user_id = ? 
          AND p.valid_until >= ?
        ORDER BY p.purchase_date DESC
        LIMIT 1
      `
      )
      .get(userId, today)

    const expiredPurchases = db
      .prepare(
        `
        SELECT 
          p.*,
          ps.name as pass_name,
          ps.price as pass_price,
          ps.duration_days as pass_duration_days
        FROM purchases p
        INNER JOIN passes ps ON p.pass_id = ps.id
        WHERE p.user_id = ? 
          AND p.valid_until < ?
        ORDER BY p.purchase_date DESC
      `
      )
      .all(userId, today)

    res.json({
      user,
      activePass: activePurchase || null,
      expiredPasses: expiredPurchases || [],
    })
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas pobierania profilu.' })
  }
}


export function getUserPass(req, res) {
  const userId = req.params.id
  const today = new Date().toISOString().split('T')[0]

  try {
    const userPass = db
      .prepare(
        `
        SELECT 
          p.*,
          ps.name as pass_name,
          ps.price as pass_price,
          ps.duration_days as pass_duration_days
        FROM purchases p
        INNER JOIN passes ps ON p.pass_id = ps.id
        WHERE p.user_id = ? 
          AND p.valid_until >= ?
        ORDER BY p.purchase_date DESC
        LIMIT 1
      `
      )
      .get(userId, today)

    if (!userPass) {
      return res.status(404).json({ message: 'Brak karnetu.' })
    }

    res.json(userPass)
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas pobierania karnetu użytkownika.' })
  }
}