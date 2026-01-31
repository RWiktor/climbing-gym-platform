import db from './db.js'
import bcryptjs from 'bcryptjs'

async function seedDatabase() {
  try {
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get()
    const passCount = db.prepare('SELECT COUNT(*) as count FROM passes').get()

    if (userCount.count === 0) {
      const adminPassword = await bcryptjs.hash('admin123', 10)
      const userPassword = await bcryptjs.hash('user123', 10)

      db.prepare(
        `
                INSERT INTO users (email, password_hash, first_name, last_name, role)
                VALUES (?, ?, ?, ?, ?)
            `
      ).run('admin@boulderownia.pl', adminPassword, 'Wiktor', 'Rybakowski', 'admin')

      db.prepare(
        `
                INSERT INTO users (email, password_hash, first_name, last_name, role)
                VALUES (?, ?, ?, ?, ?)
            `
      ).run('jan.kowalski@gmail.com', userPassword, 'Jan', 'Kowalski', 'user')

      if (process.env.NODE_ENV !== 'production') {
        console.log('✓ Dodano użytkowników testowych')
      }
    }

    if (passCount.count === 0) {
      const passes = [
        { name: 'Karnet Normalny', price: 170, duration_days: 30 },
        { name: 'Karnet Studencki', price: 130, duration_days: 30 },
        { name: 'Karnet Multisport', price: 100, duration_days: 30 },
      ]

      const insertPass = db.prepare(`
                INSERT INTO passes (name, price, duration_days, is_active)
                VALUES (?, ?, ?, 1)
            `)

      passes.forEach((pass) => {
        insertPass.run(pass.name, pass.price, pass.duration_days)
      })

      if (process.env.NODE_ENV !== 'production') {
        console.log('✓ Dodano karnety testowe')
      }
    }
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Błąd podczas seedowania bazy danych:', error)
    }
  }
}

seedDatabase()
export default seedDatabase
