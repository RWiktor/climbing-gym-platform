import { useActionState, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import api from '../../api'
import { useToast, Toast } from '../../components/Toast'

export default function AddUserForm() {
  const navigate = useNavigate()
  const { toast, showToast } = useToast()
  const [formValues, setFormValues] = useState({
    email: '',
    first_name: '',
    last_name: '',
    password: '',
  })

  async function addUser(prevState, formData) {
    const data = Object.fromEntries(formData)

    const email = data.email?.trim()
    const first_name = data.first_name?.trim()
    const last_name = data.last_name?.trim()
    const password = data.password

    if (!email || !password || !first_name || !last_name) {
      return { error: 'Wszystkie pola są wymagane.' }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return { error: 'Nieprawidłowy format emaila.' }
    }

    if (first_name.length < 2 || first_name.length > 50) {
      return { error: 'Imię musi mieć od 2 do 50 znaków.' }
    }

    if (last_name.length < 2 || last_name.length > 50) {
      return { error: 'Nazwisko musi mieć od 2 do 50 znaków.' }
    }

    if (password.length < 6) {
      return { error: 'Hasło musi mieć minimum 6 znaków.' }
    }

    try {
      await api.post('/users', {
        email,
        first_name,
        last_name,
        password,
        role: data.role || 'user',
      })
      showToast('Użytkownik został pomyślnie dodany.', 'success')
      navigate('/admin/users')
      return {}
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Błąd podczas dodawania użytkownika'
      return { error: errorMessage }
    }
  }

  const [state, formAction, isPending] = useActionState(addUser, {})

  return (
    <>
      <Header />
      <Toast toast={toast} />
      <main>
        <section className="section">
          <div className="card container">
            <h2>Dodaj nowego użytkownika</h2>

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
              />

              <label htmlFor="role">Rola</label>
              <select id="role" name="role" defaultValue="user" disabled={isPending}>
                <option value="user">Użytkownik</option>
                <option value="admin">Admin</option>
              </select>

              {state.error && <p className="error">Błąd: {state.error}</p>}

              <div className="actions">
                <button className="btn btn-orange" type="submit" disabled={isPending}>
                  {isPending ? 'Dodawanie...' : 'Dodaj użytkownika'}
                </button>

                <button
                  className="btn btn-gray"
                  type="button"
                  onClick={() => navigate('/admin/users')}
                  disabled={isPending}
                >
                  Anuluj
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
