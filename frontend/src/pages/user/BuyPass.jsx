import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import api from '../../api'
import { useAuth } from '../../context/AuthContext'
import { useToast, Toast } from '../../components/Toast'
import { ConfirmModal } from '../../components/ConfirmModal'

export default function BuyPass() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [passes, setPasses] = useState([])
  const [selectedPass, setSelectedPass] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [purchasing, setPurchasing] = useState(false)
  const [hasActivePass, setHasActivePass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const { toast, showToast } = useToast()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const passesResponse = await api.get('/passes/active')
        setPasses(passesResponse.data)

        const profileResponse = await api.get('/users/me/profile')
        setHasActivePass(Boolean(profileResponse.data?.activePass))
      } catch (error) {
        setError('Błąd podczas pobierania danych')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handlePurchaseClick = () => {
    if (!selectedPass) {
      showToast('Wybierz karnet przed zakupem', 'error')
      return
    }

    if (!user) {
      showToast('Musisz być zalogowany aby kupić karnet.', 'error')
      return
    }

    setShowConfirm(true)
  }

  const handleConfirmPurchase = async () => {
    setShowConfirm(false)
    setPurchasing(true)
    try {
      await api.post('/purchases', {
        user_email: user.email,
        pass_id: selectedPass.id,
      })
      showToast('Karnet został pomyślnie zakupiony!', 'success')
      navigate('/myprofile')
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Nie udało się zakupić karnetu'
      showToast(errorMessage, 'error')
    } finally {
      setPurchasing(false)
    }
  }

  const totalPrice = selectedPass ? selectedPass.price : 0

  return (
    <>
      <Header />
      <Toast toast={toast} />
      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirmPurchase}
        title="Potwierdzenie zakupu"
        message={`Czy na pewno chcesz kupić karnet "${selectedPass?.name}" za ${selectedPass?.price} PLN?`}
      />
      <main>
        <section className="section">
          <div className="card container">
            <h2>Kup karnet</h2>

            {loading && <p>Ładowanie...</p>}
            {error && <p>{error}</p>}
            {!loading && !error && hasActivePass && <p>Masz już aktywny karnet. Nie możesz kupić drugiego.</p>}
            {!loading && !error && !hasActivePass && passes.length === 0 && <p>Brak dostępnych karnetów.</p>}

            {!loading && !error && !hasActivePass && passes.length > 0 && (
              <>
                <div className="form">
                  {passes.map((pass) => (
                    <div key={pass.id}>
                      <label>
                        <input
                          type="radio"
                          name="pass"
                          value={pass.id}
                          checked={selectedPass?.id === pass.id}
                          onChange={() => setSelectedPass(pass)}
                          disabled={purchasing}
                        />
                        <span>
                          {pass.name} - {pass.price} PLN ({pass.duration_days} dni)
                        </span>
                      </label>
                    </div>
                  ))}
                </div>

                {selectedPass && (
                  <div className="actions">
                    <p>
                      <strong>Suma: {totalPrice} PLN</strong>
                    </p>
                    <button className="btn btn-orange" onClick={handlePurchaseClick} disabled={purchasing}>
                      {purchasing ? 'Kupowanie...' : 'Zakup'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
