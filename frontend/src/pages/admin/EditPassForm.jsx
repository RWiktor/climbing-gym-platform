import { useNavigate, useParams } from 'react-router-dom'
import { useState, useEffect, useActionState } from 'react'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import api from '../../api'
import { useToast, Toast } from '../../components/Toast'

export default function EditPassForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [pass, setPass] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { toast, showToast } = useToast()

  useEffect(() => {
    const fetchPass = async () => {
      try {
        const { data } = await api.get(`/passes/${id}`)
        setPass(data)
      } catch (error) {
        setError('Błąd podczas pobierania karnetu.')
      } finally {
        setLoading(false)
      }
    }
    fetchPass()
  }, [id])

  async function editPass(prevState, formData) {
    const data = Object.fromEntries(formData)

    if (!data.name || data.name.trim().length === 0) {
      return { error: 'Nazwa karnetu jest wymagana.' }
    }

    const price = parseFloat(data.price)
    if (isNaN(price) || price < 0) {
      return { error: 'Cena musi być liczbą większą lub równą 0.' }
    }

    const duration_days = parseInt(data.duration_days)
    if (isNaN(duration_days) || duration_days <= 0 || !Number.isInteger(duration_days)) {
      return { error: 'Czas trwania musi być liczbą całkowitą większą od 0.' }
    }

    try {
      await api.put(`/passes/${id}`, {
        name: data.name.trim(),
        price,
        duration_days,
        is_active: data.is_active === '1' ? 1 : 0,
      })
      showToast('Karnet został pomyślnie zaktualizowany.', 'success')
      navigate('/admin/passes')
      return {}
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Błąd podczas aktualizacji karnetu'
      return { error: errorMessage }
    }
  }
  
  const [state, formAction, isPending] = useActionState(editPass, {})

  return (
    <>
      <Header />
      <Toast toast={toast} />
      <main>
        <section className="section">
          <div className="card container">
            <h2>Edytuj karnet</h2>
            {loading ? (
              <p>Ładowanie danych karnetu...</p>
            ) : error ? (
              <p>{error}</p>
            ) : (
              <form className="form" action={formAction}>
                <label htmlFor="name">Nazwa karnetu</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="Nazwa karnetu"
                  defaultValue={pass.name}
                  required
                  disabled={isPending}
                />

                <label htmlFor="price">Cena</label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  defaultValue={pass.price}
                  required
                  disabled={isPending}
                />

                <label htmlFor="duration_days">Czas trwania (dni)</label>
                <input
                  type="number"
                  id="duration_days"
                  name="duration_days"
                  placeholder="30"
                  min="1"
                  defaultValue={pass.duration_days}
                  required
                  disabled={isPending}
                />

                <label htmlFor="is_active">Status</label>
                <select id="is_active" name="is_active" defaultValue={pass.is_active} disabled={isPending}>
                  <option value="1">Aktywny</option>
                  <option value="0">Nieaktywny</option>
                </select>

                {state.error && <p className="error">Błąd: {state.error}</p>}

                <div className="actions">
                  <button className="btn btn-orange" type="submit" disabled={isPending}>
                    {isPending ? 'Zapisywanie...' : 'Zapisz zmiany'}
                  </button>

                  <button
                    className="btn btn-gray"
                    type="button"
                    onClick={() => navigate('/admin/passes')}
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
