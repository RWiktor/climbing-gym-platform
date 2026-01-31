import { useState, useEffect, useActionState } from 'react'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import api from '../../api'
import { useToast, Toast } from '../../components/Toast'

export default function MyProfile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const { toast, showToast } = useToast()

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get('/users/me/profile')
        setProfile(data)
      } catch (error) {
        setError('Błąd podczas pobierania danych profilu')
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [])

  const isPassValid = (validUntil) => {
    if (!validUntil) return false
    const today = new Date()
    const validDate = new Date(validUntil)
    return validDate >= today
  }

  async function handleChangePassword(prevState, formData) {
    const data = Object.fromEntries(formData)

    if (!data.current_password || !data.new_password || !data.confirm_password) {
      return { error: 'Wszystkie pola są wymagane.' }
    }

    if (data.new_password.length < 6) {
      return { error: 'Nowe hasło musi mieć minimum 6 znaków.' }
    }

    if (data.new_password !== data.confirm_password) {
      return { error: 'Nowe hasła nie są identyczne.' }
    }

    try {
      await api.put('/users/me/password', {
        current_password: data.current_password,
        new_password: data.new_password,
      })
      showToast('Hasło zostało zmienione pomyślnie.', 'success')
      setShowPasswordForm(false)
      return {}
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Błąd podczas zmiany hasła.'
      return { error: errorMessage }
    }
  }

  const [passwordState, passwordFormAction, isPasswordPending] = useActionState(handleChangePassword, {})

  return (
    <>
      <Header />
      <Toast toast={toast} />
      <main>
        <section className="section">
          <div className="card container">
            <h2>Mój profil</h2>

            {loading && <p>Ładowanie...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && profile && (
              <>
                <h3>Dane użytkownika</h3>
                <table className="admin-table">
                  <tbody>
                    <tr>
                      <td>Imię i nazwisko:</td>
                      <td>
                        {profile.user.first_name} {profile.user.last_name}
                      </td>
                    </tr>
                    <tr>
                      <td>Email:</td>
                      <td>{profile.user.email}</td>
                    </tr>
                    <tr>
                      <td>Rola:</td>
                      <td>{profile.user.role === 'admin' ? 'Administrator' : 'Użytkownik'}</td>
                    </tr>
                    <tr>
                      <td>Data rejestracji:</td>
                      <td>{profile.user.created_at}</td>
                    </tr>
                  </tbody>
                </table>

                <div className="actions" style={{ marginTop: '1rem' }}>
                  <button className="btn btn-orange" onClick={() => setShowPasswordForm(!showPasswordForm)}>
                    {showPasswordForm ? 'Ukryj formularz zmiany hasła' : 'Zmień hasło'}
                  </button>
                </div>

                {showPasswordForm && (
                  <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: 'rgba(255, 255, 255, 0.02)', borderRadius: '0.5rem' }}>
                    <h3>Zmiana hasła</h3>
                    <form className="form" action={passwordFormAction}>
                      <label htmlFor="current_password">Obecne hasło</label>
                      <input
                        type="password"
                        id="current_password"
                        name="current_password"
                        placeholder="Wpisz obecne hasło"
                        required
                        disabled={isPasswordPending}
                      />

                      <label htmlFor="new_password">Nowe hasło</label>
                      <input
                        type="password"
                        id="new_password"
                        name="new_password"
                        placeholder="Wpisz nowe hasło (minimum 6 znaków)"
                        required
                        minLength={6}
                        disabled={isPasswordPending}
                      />

                      <label htmlFor="confirm_password">Potwierdź nowe hasło</label>
                      <input
                        type="password"
                        id="confirm_password"
                        name="confirm_password"
                        placeholder="Powtórz nowe hasło"
                        required
                        minLength={6}
                        disabled={isPasswordPending}
                      />

                      {passwordState.error && <p className="error">Błąd: {passwordState.error}</p>}

                      <div className="actions">
                        <button className="btn btn-orange" type="submit" disabled={isPasswordPending}>
                          {isPasswordPending ? 'Zmienianie...' : 'Zmień hasło'}
                        </button>
                        <button
                          className="btn btn-gray"
                          type="button"
                          onClick={() => setShowPasswordForm(false)}
                          disabled={isPasswordPending}
                        >
                          Anuluj
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <h3 style={{ marginTop: '2rem' }}>Aktualny karnet</h3>
                {profile.activePass ? (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Nazwa karnetu</th>
                        <th>Cena</th>
                        <th>Data zakupu</th>
                        <th>Wazny do</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{profile.activePass.pass_name}</td>
                        <td>{profile.activePass.pass_price} PLN</td>
                        <td>{profile.activePass.purchase_date}</td>
                        <td>{profile.activePass.valid_until}</td>
                        <td>{isPassValid(profile.activePass.valid_until) ? 'Aktywny' : 'Wygasł'}</td>
                      </tr>
                    </tbody>
                  </table>
                ) : (
                  <p>Nie masz aktywnego karnetu. Zachęcamy do zakupu karnetu w zakładce Kup karnet!</p>
                )}

                {profile.expiredPasses && profile.expiredPasses.length > 0 && (
                  <>
                    <h3 style={{ marginTop: '2rem' }}>Wygasłe karnety</h3>
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Nazwa karnetu</th>
                          <th>Cena</th>
                          <th>Data zakupu</th>
                          <th>Wygasł</th>
                        </tr>
                      </thead>
                      <tbody>
                        {profile.expiredPasses.map((pass) => (
                          <tr key={pass.id}>
                            <td>{pass.pass_name}</td>
                            <td>{pass.pass_price} PLN</td>
                            <td>{pass.purchase_date}</td>
                            <td>{pass.valid_until}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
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
