import db from '../db/db.js'
import validator from 'validator'

export function getPurchases(req, res) {
  const page = parseInt(req.query.page) || 1
  
  if (page < 1 || isNaN(page)) {
    return res.status(400).json({ message: 'Nieprawidłowy numer strony.' })
  }
  
  const limit = 5
  const offset = (page - 1) * limit

  const totalPurchases = db.prepare('SELECT COUNT(*) as count FROM purchases').get().count
  const purchases = db
    .prepare(
      `
      SELECT 
        p.*,
        u.email as user_email,
        ps.name as pass_name
      FROM purchases p
      INNER JOIN users u ON p.user_id = u.id
      INNER JOIN passes ps ON p.pass_id = ps.id
      LIMIT ? OFFSET ?
    `
    )
    .all(limit, offset)

  res.json({
    purchases,
    currentPage: page,
    totalPages: Math.ceil(totalPurchases / limit),
    totalPurchases,
  })
}

export function getPurchase(req, res) {
  const purchaseId = req.params.id
  const userId = req.user.id
  const userRole = req.user.role

  const purchase = db
    .prepare(
      `
      SELECT 
        p.*,
        u.email as user_email
      FROM purchases p
      INNER JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
    `
    )
    .get(purchaseId)

  if (!purchase) {
    return res.status(404).json({ message: 'Zakup o podanym ID nie istnieje.' })
  }

  if (userRole !== 'admin' && purchase.user_id !== userId) {
    return res.status(403).json({ message: 'Brak dostępu do tego zakupu.' })
  }

  res.json(purchase)
}

export function addPurchase(req, res) {
  const { user_email, pass_id, start_date } = req.body
  const loggedInUserId = req.user.id
  const userRole = req.user.role

  if (!user_email) {
    return res.status(400).json({ message: 'Email użytkownika jest wymagany.' })
  }

  if (!validator.isEmail(user_email)) {
    return res.status(400).json({ message: 'Nieprawidłowy format emaila.' })
  }

  if (!pass_id || isNaN(pass_id)) {
    return res.status(400).json({ message: 'Nieprawidłowy ID karnetu.' })
  }

  let purchaseDate
  if (start_date) {
    purchaseDate = new Date(start_date)
    if (isNaN(purchaseDate.getTime())) {
      return res.status(400).json({ message: 'Nieprawidłowy format daty startu.' })
    }
  } else {
    purchaseDate = new Date()
  }

  try {
    const user = db.prepare('SELECT id FROM users WHERE email = ?').get(user_email)
    if (!user) {
      return res.status(404).json({ message: 'Użytkownik o podanym emailu nie istnieje.' })
    }

    const user_id = user.id

    if (userRole !== 'admin' && user_id !== loggedInUserId) {
      return res.status(403).json({ message: 'Możesz kupić karnet tylko dla siebie.' })
    }

    const pass = db.prepare('SELECT * FROM passes WHERE id = ? AND is_active = 1').get(pass_id)
    if (!pass) {
      return res.status(404).json({ message: 'Karnet nie istnieje lub nie jest aktywny.' })
    }

    const purchaseDateFormatted = purchaseDate.toISOString().split('T')[0]
    const existingPurchase = db
      .prepare('SELECT * FROM purchases WHERE user_id = ? AND valid_until >= ?')
      .get(user_id, purchaseDateFormatted)

    if (existingPurchase) {
      return res.status(400).json({ message: 'Masz już aktywny karnet. Nie możesz kupić drugiego.' })
    }

    const validUntil = new Date(purchaseDate)
    validUntil.setDate(validUntil.getDate() + pass.duration_days)

    const validUntilFormatted = validUntil.toISOString().split('T')[0]

    db.prepare('INSERT INTO purchases (user_id, pass_id, purchase_date, valid_until) VALUES (?, ?, ?, ?)').run(
      user_id,
      pass_id,
      purchaseDateFormatted,
      validUntilFormatted
    )

    res.status(201).json({ message: 'Karnet został przypisany użytkownikowi.' })
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas dodawania zakupu.' })
  }
}

export function updatePurchase(req, res) {
  const purchaseId = req.params.id
  const { user_id, pass_id, purchase_date, valid_until } = req.body
  const loggedInUserId = req.user.id
  const userRole = req.user.role

  if (!purchaseId || isNaN(purchaseId)) {
    return res.status(400).json({ message: 'Nieprawidłowy ID zakupu.' })
  }

  try {
    const existingPurchase = db.prepare('SELECT * FROM purchases WHERE id = ?').get(purchaseId)
    if (!existingPurchase) {
      return res.status(404).json({ message: 'Zakup o podanym ID nie istnieje.' })
    }

    if (userRole !== 'admin' && existingPurchase.user_id !== loggedInUserId) {
      return res.status(403).json({ message: 'Możesz edytować tylko swoje zakupy.' })
    }

    const { user_email } = req.body
    let updateUserId = existingPurchase.user_id

    if (user_email) {
      if (!validator.isEmail(user_email)) {
        return res.status(400).json({ message: 'Nieprawidłowy format emaila.' })
      }
      const user = db.prepare('SELECT id FROM users WHERE email = ?').get(user_email)
      if (!user) {
        return res.status(404).json({ message: 'Użytkownik o podanym emailu nie istnieje.' })
      }
      updateUserId = user.id

      if (userRole !== 'admin' && updateUserId !== loggedInUserId) {
        return res.status(403).json({ message: 'Możesz przypisać karnet tylko sobie.' })
      }
    }

    const updateData = {
      user_id: updateUserId,
      pass_id: pass_id || existingPurchase.pass_id,
      purchase_date: purchase_date || existingPurchase.purchase_date,
      valid_until: valid_until || existingPurchase.valid_until,
    }

    if (updateData.pass_id) {
      if (isNaN(updateData.pass_id) || !Number.isInteger(Number(updateData.pass_id)) || updateData.pass_id <= 0) {
        return res.status(400).json({ message: 'Nieprawidłowy ID karnetu. Musi być dodatnią liczbą całkowitą.' })
      }
      
      const pass = db.prepare('SELECT * FROM passes WHERE id = ?').get(updateData.pass_id)
      if (!pass) {
        return res.status(404).json({ message: 'Karnet nie istnieje.' })
      }
    }

    if (purchase_date) {
      const purchaseDate = new Date(purchase_date)
      if (isNaN(purchaseDate.getTime())) {
        return res.status(400).json({ message: 'Nieprawidłowy format daty zakupu.' })
      }
      updateData.purchase_date = purchaseDate.toISOString().split('T')[0]
    }

    if (valid_until) {
      const validUntil = new Date(valid_until)
      if (isNaN(validUntil.getTime())) {
        return res.status(400).json({ message: 'Nieprawidłowy format daty ważności.' })
      }
      updateData.valid_until = validUntil.toISOString().split('T')[0]
    }

    db.prepare('UPDATE purchases SET user_id = ?, pass_id = ?, purchase_date = ?, valid_until = ? WHERE id = ?').run(
      updateData.user_id,
      updateData.pass_id,
      updateData.purchase_date,
      updateData.valid_until,
      purchaseId
    )

    res.status(200).json({ message: `Zakup o ID ${purchaseId} został zaktualizowany.` })
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas aktualizacji zakupu.' })
  }
}

export function deletePurchase(req, res) {
  const purchaseId = req.params.id

  if (!purchaseId || isNaN(purchaseId)) {
    return res.status(400).json({ message: 'Nieprawidłowy ID zakupu.' })
  }

  try {
    const stmt = db.prepare('DELETE FROM purchases WHERE id = ?').run(purchaseId)

    if (stmt.changes > 0) {
      res.status(200).json({ message: `Zakup o ID ${purchaseId} został usunięty.` })
    } else {
      res.status(404).json({ message: `Zakup o ID ${purchaseId} nie istnieje.` })
    }
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas usuwania zakupu.' })
  }
}
