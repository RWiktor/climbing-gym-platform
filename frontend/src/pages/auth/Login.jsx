import { useActionState, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Header from '../../components/Header'
import Footer from '../../components/Footer'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [formValues, setFormValues] = useState({
    email: '',
    password: '',
  })

  async function handleLogin(prevState, formData) {
    const data = Object.fromEntries(formData)
    let { email, password } = data

    email = email?.trim()
    password = password?.trim()

    if (!email || !password) {
      return { error: 'Email i hasło są wymagane.' }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return { error: 'Nieprawidłowy format emaila.' }
    }

    if (password.length < 6) {
      return { error: 'Hasło musi mieć minimum 6 znaków.' }
    }

    try {
      await login(email, password)
      navigate('/')
      return {}
    } catch (error) {
      return { error: error.message || 'Błąd podczas logowania.' }
    }
  }

  const [state, formAction, isPending] = useActionState(handleLogin, {})

  return (
    <>
      <Header />
      <main>
        <section className="section">
          <div className="card login container">
            <h2>Zaloguj się</h2>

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

              <label htmlFor="password">Hasło</label>
              <input
                type="password"
                id="password"
                name="password"
                placeholder="Hasło"
                required
                disabled={isPending}
                value={formValues.password}
                onChange={(e) => setFormValues((prev) => ({ ...prev, password: e.target.value }))}
              />

              {state.error && <p className="error">Błąd: {state.error}</p>}

              <div className="actions">
                <button className="btn btn-orange" type="submit" disabled={isPending}>
                  {isPending ? 'Logowanie...' : 'Zaloguj'}
                </button>

                <Link to="/auth/register" className="btn btn-gray">
                  Rejestracja
                </Link>
              </div>
            </form>

            <p className="text-center">
              Nie masz konta? <Link to="/auth/register">Zarejestruj się</Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
