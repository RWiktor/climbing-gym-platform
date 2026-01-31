import { useActionState, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import api from '../../api'
import { useToast, Toast } from '../../components/Toast'

export default function AddPurchaseForm() {
  const navigate = useNavigate()
  const [passes, setPasses] = useState([])
  const { toast, showToast } = useToast()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const passesResponse = await api.get('/passes/active')
        setPasses(passesResponse.data)
      } catch (error) {
        showToast('Błąd podczas pobierania danych', 'error')
      }
    }
    fetchData()
  }, [showToast])

  async function addPurchase(prevState, formData) {
    const data = Object.fromEntries(formData)

    if (!data.user_email) {
      return { error: 'Email użytkownika jest wymagany.' }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(data.user_email)) {
      return { error: 'Nieprawidłowy format emaila.' }
    }

    try {
      await api.post('/purchases', {
        user_email: data.user_email.trim(),
        pass_id: parseInt(data.pass_id),
        start_date: data.start_date || null,
      })
      showToast('Zakup został pomyślnie dodany.', 'success')
      navigate('/admin/purchases')
      return {}
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Błąd podczas dodawania zakupu'
      return { error: errorMessage }
    }
  }

  const [state, formAction, isPending] = useActionState(addPurchase, {})

  return (
    <>
      <Header />
      <Toast toast={toast} />
      <main>
        <section className="section">
          <div className="card container">
            <h2>Dodaj nowy zakup</h2>

            <form className="form" action={formAction}>
              <label htmlFor="user_email">Email Użytkownika</label>
              <input
                type="email"
                id="user_email"
                name="user_email"
                placeholder="przyklad@mail.com"
                required
                disabled={isPending}
              />

              <label htmlFor="pass_id">Karnet</label>
              <select id="pass_id" name="pass_id" required disabled={isPending}>
                <option value="">Wybierz karnet</option>
                {passes.map((pass) => (
                  <option key={pass.id} value={pass.id}>
                    {pass.name} - {pass.price} PLN ({pass.duration_days} dni)
                  </option>
                ))}
              </select>

              <label htmlFor="start_date">Data rozpoczęcia (opcjonalnie)</label>
              <input type="date" id="start_date" name="start_date" disabled={isPending} />

              {state.error && <p className="error">Błąd: {state.error}</p>}

              <div className="actions">
                <button className="btn btn-orange" type="submit" disabled={isPending}>
                  {isPending ? 'Dodawanie...' : 'Dodaj zakup'}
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
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
