import { useNavigate, useParams } from 'react-router-dom'
import { useState, useEffect, useActionState } from 'react'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import api from '../../api'
import { useToast, Toast } from '../../components/Toast'

export default function EditUserForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { toast, showToast } = useToast()

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await api.get(`/users/${id}`)
        setUser(data)
      } catch (error) {
        setError('Błąd podczas pobierania użytkownika.')
      } finally {
        setLoading(false)
      }
    }
    fetchUser()
  }, [id])

  async function editUser(prevState, formData) {
    const data = Object.fromEntries(formData)

    const first_name = data.first_name?.trim()
    const last_name = data.last_name?.trim()

    if (first_name && (first_name.length < 2 || first_name.length > 50)) {
      return { error: 'Imię musi mieć od 2 do 50 znaków.' }
    }

    if (last_name && (last_name.length < 2 || last_name.length > 50)) {
      return { error: 'Nazwisko musi mieć od 2 do 50 znaków.' }
    }

    try {
      await api.put(`/users/${id}`, data)
      showToast('Dane użytkownika zostały pomyślnie zaktualizowane.', 'success')
      navigate('/admin/users')
      return {}
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Błąd podczas aktualizacji użytkownika'
      return { error: errorMessage }
    }
  }

  const [state, formAction, isPending] = useActionState(editUser, {})

  return (
    <>
      <Header />
      <Toast toast={toast} />
      <main>
        <section className="section">
          <div className="card container">
            <h2>Edytuj użytkownika</h2>
            {loading ? (
              <p>Ładowanie danych użytkownika...</p>
            ) : error ? (
              <p>{error}</p>
            ) : (
              <form className="form" action={formAction}>
                <label htmlFor="email">Adres e-mail</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="przyklad@mail.com"
                  defaultValue={user.email}
                  required
                  disabled={isPending}
                />

                <label htmlFor="first_name">Imię</label>
                <input
                  type="text"
                  id="first_name"
                  name="first_name"
                  placeholder="Imię"
                  defaultValue={user.first_name}
                  required
                  minLength={2}
                  maxLength={50}
                  disabled={isPending}
                />

                <label htmlFor="last_name">Nazwisko</label>
                <input
                  type="text"
                  id="last_name"
                  name="last_name"
                  placeholder="Nazwisko"
                  defaultValue={user.last_name}
                  required
                  minLength={2}
                  maxLength={50}
                  disabled={isPending}
                />

                <label htmlFor="role">Rola</label>
                <select id="role" name="role" defaultValue={user.role} disabled={isPending}>
                  <option value="user">Użytkownik</option>
                  <option value="admin">Admin</option>
                </select>

                {state.error && <p className="error">Błąd: {state.error}</p>}

                <div className="actions">
                  <button className="btn btn-orange" type="submit" disabled={isPending}>
                    {isPending ? 'Zapisywanie...' : 'Zapisz zmiany'}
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
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
