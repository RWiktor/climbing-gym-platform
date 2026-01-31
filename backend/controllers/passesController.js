import db from '../db/db.js'

export function getPasses(req, res) {
  const page = parseInt(req.query.page) || 1
  
  if (page < 1 || isNaN(page)) {
    return res.status(400).json({ message: 'Nieprawidłowy numer strony.' })
  }
  
  const limit = 5
  const offset = (page - 1) * limit

  const totalPasses = db.prepare('SELECT COUNT(*) as count FROM passes').get().count
  const passes = db.prepare('SELECT * FROM passes LIMIT ? OFFSET ?').all(limit, offset)

  res.json({
    passes,
    currentPage: page,
    totalPages: Math.ceil(totalPasses / limit),
    totalPasses,
  })
}

export function getActivePasses(req, res) {
  const passes = db.prepare('SELECT * FROM passes WHERE is_active = 1').all()
  res.json(passes)
}

export function getPass(req, res) {
  const passId = req.params.id
  const pass = db.prepare('SELECT * FROM passes WHERE id = ?').get(passId)

  if (!pass) {
    return res.status(404).json({ message: 'Karnet o podanym ID nie istnieje.' })
  }

  res.json(pass)
}

export function addPass(req, res) {
  const { name, price, duration_days, is_active } = req.body

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ message: 'Nazwa karnetu jest wymagana.' })
  }

  if (price === undefined || isNaN(price) || price < 0) {
    return res.status(400).json({ message: 'Cena musi być liczbą większą lub równą 0.' })
  }

  if (!duration_days || isNaN(duration_days) || duration_days <= 0 || !Number.isInteger(Number(duration_days))) {
    return res.status(400).json({ message: 'Czas trwania musi być liczbą całkowitą większą od 0.' })
  }

  const isActiveValue = is_active !== undefined ? (is_active ? 1 : 0) : 1

  try {
    db.prepare('INSERT INTO passes (name, price, duration_days, is_active) VALUES (?, ?, ?, ?)').run(
      name.trim(),
      price,
      duration_days,
      isActiveValue
    )

    res.status(201).json({ message: 'Karnet został dodany.' })
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas dodawania karnetu.' })
  }
}

export function deletePass(req, res) {
  const passId = req.params.id

  if (!passId || isNaN(passId)) {
    return res.status(400).json({ message: 'Nieprawidłowy ID karnetu.' })
  }

  try {
    const stmt = db.prepare('DELETE FROM passes WHERE id = ?').run(passId)
    if (stmt.changes > 0) {
      res.status(200).json({ message: `Karnet o ID ${passId} został usunięty.` })
    } else {
      res.status(404).json({ message: `Karnet o ID ${passId} nie istnieje.` })
    }
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas usuwania karnetu.' })
  }
}

export function updatePass(req, res) {
  const passId = req.params.id
  const { name, price, duration_days, is_active } = req.body

  if (!passId || isNaN(passId)) {
    return res.status(400).json({ message: 'Nieprawidłowy ID karnetu.' })
  }

  try {
    const existingPass = db.prepare('SELECT * FROM passes WHERE id = ?').get(passId)
    if (!existingPass) {
      return res.status(404).json({ message: 'Karnet o podanym ID nie istnieje.' })
    }

    const updateData = {
      name: name !== undefined ? name.trim() : existingPass.name,
      price: price !== undefined ? price : existingPass.price,
      duration_days: duration_days !== undefined ? duration_days : existingPass.duration_days,
      is_active: is_active !== undefined ? (is_active ? 1 : 0) : existingPass.is_active,
    }

    if (typeof updateData.name !== 'string' || updateData.name === '') {
      return res.status(400).json({ message: 'Nazwa karnetu jest wymagana.' })
    }

    if (isNaN(updateData.price) || updateData.price < 0) {
      return res.status(400).json({ message: 'Cena musi być liczbą większą lub równą 0.' })
    }

    if (!Number.isInteger(Number(updateData.duration_days)) || updateData.duration_days <= 0) {
      return res.status(400).json({ message: 'Czas trwania musi być liczbą całkowitą większą od 0.' })
    }

    const stmt = db
      .prepare('UPDATE passes SET name = ?, price = ?, duration_days = ?, is_active = ? WHERE id = ?')
      .run(updateData.name, updateData.price, updateData.duration_days, updateData.is_active, passId)

    res.status(200).json({ message: `Karnet o ID ${passId} został zaktualizowany.` })
  } catch (error) {
    res.status(500).json({ message: 'Wystąpił błąd podczas aktualizacji karnetu.' })
  }
}
