import { useActionState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import api from '../../api'
import { useToast, Toast } from '../../components/Toast'

export default function AddPassForm() {
  const navigate = useNavigate()
  const { toast, showToast } = useToast()

  async function addPass(prevState, formData) {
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
      await api.post('/passes', {
        name: data.name.trim(),
        price,
        duration_days,
        is_active: data.is_active === '1' ? 1 : 0,
      })
      showToast('Karnet został pomyślnie dodany.', 'success')
      navigate('/admin/passes')
      return {}
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Błąd podczas dodawania karnetu'
      return { error: errorMessage }
    }
  }

  const [state, formAction, isPending] = useActionState(addPass, {})

  return (
    <>
      <Header />
      <Toast toast={toast} />
      <main>
        <section className="section">
          <div className="card container">
            <h2>Dodaj nowy karnet</h2>

            <form className="form" action={formAction}>
              <label htmlFor="name">Nazwa karnetu</label>
              <input type="text" id="name" name="name" placeholder="Nazwa karnetu" required disabled={isPending} />

              <label htmlFor="price">Cena</label>
              <input
                type="number"
                id="price"
                name="price"
                placeholder="0.00"
                step="0.01"
                min="0"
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
                required
                disabled={isPending}
              />

              <label htmlFor="is_active">Status</label>
              <select id="is_active" name="is_active" defaultValue="1" disabled={isPending}>
                <option value="1">Aktywny</option>
                <option value="0">Nieaktywny</option>
              </select>

              {state.error && <p className="error">Błąd: {state.error}</p>}

              <div className="actions">
                <button className="btn btn-orange" type="submit" disabled={isPending}>
                  {isPending ? 'Dodawanie...' : 'Dodaj karnet'}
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
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
