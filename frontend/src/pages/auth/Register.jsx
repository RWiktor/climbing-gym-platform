import { useActionState, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Header from '../../components/Header'
import Footer from '../../components/Footer'

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [formValues, setFormValues] = useState({
    email: '',
    password: '',
    password_repeat: '',
    first_name: '',
    last_name: '',
  })

  async function handleRegister(prevState, formData) {
    const data = Object.fromEntries(formData)
    let { email, password, password_repeat, first_name, last_name } = data

    email = email?.trim()
    first_name = first_name?.trim()
    last_name = last_name?.trim()

    const errors = []

    if (!email) errors.push('Email jest wymagany.')
    if (!password) errors.push('Hasło jest wymagane.')
    if (!password_repeat) errors.push('Powtórzenie hasła jest wymagane.')
    if (!first_name) errors.push('Imię jest wymagane.')
    if (!last_name) errors.push('Nazwisko jest wymagane.')

    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        errors.push('Nieprawidłowy format emaila.')
      }
    }

    if (first_name) {
      if (first_name.length < 2 || first_name.length > 50) {
        errors.push('Imię musi mieć od 2 do 50 znaków.')
      }
      if (!/^[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ\s-]+$/.test(first_name)) {
        errors.push('Imię może zawierać tylko litery, spacje i myślniki.')
      }
    }

    if (last_name) {
      if (last_name.length < 2 || last_name.length > 50) {
        errors.push('Nazwisko musi mieć od 2 do 50 znaków.')
      }
      if (!/^[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ\s-]+$/.test(last_name)) {
        errors.push('Nazwisko może zawierać tylko litery, spacje i myślniki.')
      }
    }

    if (password && password.length < 6) {
      errors.push('Hasło musi mieć minimum 6 znaków.')
    }

    if (password && password_repeat && password !== password_repeat) {
      errors.push('Hasła nie są identyczne.')
    }

    if (errors.length > 0) {
      return { errors }
    }

    try {
      await register(email, password, first_name, last_name)
      navigate('/')
      return {}
    } catch (error) {
      return { errors: [error.message || 'Błąd podczas rejestracji.'] }
    }
  }

  const [state, formAction, isPending] = useActionState(handleRegister, {})

  return (
    <>
      <Header />
      <main>
        <section className="section">
          <div className="card container">
            <h2>Zarejestruj się</h2>

            <form className="form" action={formAction}>
              <label htmlFor="email">Adres e-mail</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="przyklad@mail.com"
                required
                disabled={isPending}
                value={formValues.email}
                onChange={(e) => setFormValues((prev) => ({ ...prev, email: e.target.value }))}
              />

              <label htmlFor="first_name">Imię</label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                placeholder="Imię"
                required
                minLength={2}
                maxLength={50}
                pattern="[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ\s-]+"
                title="Imię może zawierać tylko litery, spacje i myślniki"
                disabled={isPending}
                value={formValues.first_name}
                onChange={(e) => setFormValues((prev) => ({ ...prev, first_name: e.target.value }))}
              />

              <label htmlFor="last_name">Nazwisko</label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                placeholder="Nazwisko"
                required
                minLength={2}
                maxLength={50}
                pattern="[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ\s-]+"
                title="Nazwisko może zawierać tylko litery, spacje i myślniki"
                disabled={isPending}
                value={formValues.last_name}
                onChange={(e) => setFormValues((prev) => ({ ...prev, last_name: e.target.value }))}
              />

              <label htmlFor="password">Hasło</label>
              <input
                type="password"
                id="password"
                name="password"
                placeholder="Hasło (minimum 6 znaków)"
                required
                minLength={6}
                disabled={isPending}
                value={formValues.password}
                onChange={(e) => setFormValues((prev) => ({ ...prev, password: e.target.value }))}
              />

              <label htmlFor="password_repeat">Powtórz hasło</label>
              <input
                type="password"
                id="password_repeat"
                name="password_repeat"
                placeholder="Powtórz hasło (minimum 6 znaków)"
                required
                value={formValues.password_repeat}
                onChange={(e) =>
                  setFormValues((prev) => ({ ...prev, password_repeat: e.target.value }))
                }
                minLength={6}
                disabled={isPending}
              />

              {state.errors && state.errors.length > 0 && (
                <div className="error">
                  <strong>Popraw następujące błędy:</strong>
                  <ul>
                    {state.errors.map((err, index) => (
                      <li key={index}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="actions">
                <button className="btn btn-orange" type="submit" disabled={isPending}>
                  {isPending ? 'Rejestrowanie...' : 'Zarejestruj'}
                </button>

                <Link to="/auth/login" className="btn btn-gray">
                  Anuluj
                </Link>
              </div>
            </form>

            <p className="text-center">
              Masz już konto? <Link to="/auth/login">Zaloguj się</Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
