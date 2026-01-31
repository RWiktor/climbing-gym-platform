import { useNavigate, useParams } from 'react-router-dom'
import { useState, useEffect, useActionState } from 'react'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import api from '../../api'
import { useToast, Toast } from '../../components/Toast'

export default function EditPurchaseForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [purchase, setPurchase] = useState({})
  const [passes, setPasses] = useState([])
  const [userEmail, setUserEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { toast, showToast } = useToast()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [purchaseResponse, passesResponse] = await Promise.all([
          api.get(`/purchases/${id}`),
          api.get('/passes/active'),
        ])
        setPurchase(purchaseResponse.data)
        setPasses(passesResponse.data)
        setUserEmail(purchaseResponse.data.user_email || '')
      } catch (error) {
        setError('Błąd podczas pobierania danych.')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  async function editPurchase(prevState, formData) {
    const data = Object.fromEntries(formData)

    if (!data.user_email) {
      return { error: 'Email użytkownika jest wymagany.' }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(data.user_email)) {
      return { error: 'Nieprawidłowy format emaila.' }
    }

    try {
      await api.put(`/purchases/${id}`, {
        user_email: data.user_email.trim(),
        pass_id: parseInt(data.pass_id),
        start_date: data.start_date || null,
      })
      showToast('Zakup został pomyślnie zaktualizowany.', 'success')
      navigate('/admin/purchases')
      return {}
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Błąd podczas aktualizacji zakupu'
      return { error: errorMessage }
    }
  }

  const [state, formAction, isPending] = useActionState(editPurchase, {})

  const formatDateForInput = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toISOString().split('T')[0]
  }

  return (
    <>
      <Header />
      <Toast toast={toast} />
      <main>
        <section className="section">
          <div className="card container">
            <h2>Edytuj zakup</h2>
            {loading ? (
              <p>Ładowanie danych zakupu...</p>
            ) : error ? (
              <p>{error}</p>
            ) : (
              <form className="form" action={formAction}>
                <label htmlFor="user_email">Email Użytkownika</label>
                <input
                  type="email"
                  id="user_email"
                  name="user_email"
                  placeholder="przyklad@mail.com"
                  defaultValue={userEmail}
                  required
                  disabled={isPending}
                />

                <label htmlFor="pass_id">Karnet</label>
                <select id="pass_id" name="pass_id" defaultValue={purchase.pass_id} required disabled={isPending}>
                  <option value="">Wybierz karnet</option>
                  {passes.map((pass) => (
                    <option key={pass.id} value={pass.id}>
                      {pass.name} - {pass.price} PLN ({pass.duration_days} dni)
                    </option>
                  ))}
                </select>

                <label htmlFor="start_date">Data rozpoczęcia</label>
                <input
                  type="date"
                  id="start_date"
                  name="start_date"
                  defaultValue={formatDateForInput(purchase.start_date)}
                  disabled={isPending}
                />

                {state.error && <p className="error">Błąd: {state.error}</p>}

                <div className="actions">
                  <button className="btn btn-orange" type="submit" disabled={isPending}>
                    {isPending ? 'Zapisywanie...' : 'Zapisz zmiany'}
                  </button>

                  <button
                    className="btn btn-gray"
                    type="button"
                    onClick={() => navigate('/admin/purchases')}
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
