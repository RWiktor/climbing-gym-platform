import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import AdminNav from '../../components/AdminNav'
import api from '../../api'
import { useToast, Toast } from '../../components/Toast'
import { ConfirmModal } from '../../components/ConfirmModal'

export default function UsersList() {
  const [users, setUsers] = useState([])
  const [userPasses, setUserPasses] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [expandedRow, setExpandedRow] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const { toast, showToast } = useToast()

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await api.get(`/users?page=${currentPage}`)
        setUsers(data.users)
        setTotalPages(data.totalPages)
      } catch (error) {
        setError('Błąd podczas pobierania użytkowników.')
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [currentPage])

  const getDetails = async (userId) => {
    try {
      const { data } = await api.get(`/users/getpass/${userId}`)
      setUserPasses((prev) => ({ ...prev, [userId]: data }))
    } catch (error) {
      if (error.response?.status === 404) {
        setUserPasses((prev) => ({ ...prev, [userId]: null }))
      } else {
        setError('Błąd podczas pobierania karnetu użytkownika.')
      }
    }
  }

  const handleExpandRow = (userId) => {
    if (expandedRow === userId) {
      setExpandedRow(null)
    } else {
      setExpandedRow(userId)
      if (!userPasses[userId]) {
        getDetails(userId)
      }
    }
  }

  const handleDeleteClick = (userId, userEmail) => {
    setDeleteConfirm({ userId, userEmail })
  }

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return

    try {
      await api.delete(`/users/${deleteConfirm.userId}`)
      const { data } = await api.get(`/users?page=${currentPage}`)
      setUsers(data.users)
      setTotalPages(data.totalPages)
      showToast('Użytkownik został pomyślnie usunięty', 'success')
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Nie udało się usunąć użytkownika.'
      showToast(errorMessage, 'error')
    } finally {
      setDeleteConfirm(null)
    }
  }

  return (
    <>
      <Header />
      <Toast toast={toast} />
      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDeleteConfirm}
        title="Usuwanie użytkownika"
        message={`Czy na pewno chcesz usunąć użytkownika ${deleteConfirm?.userEmail}?`}
      />
      <main>
        <section className="section">
          <div className="card container">
            <h2>Lista wszystkich użytkowników</h2>
            <AdminNav path="users" />

            {loading && <p>Ładowanie...</p>}
            {error && <p>{error}</p>}
            {!loading && !error && users.length === 0 && <p>Brak rekordów do wyświetlenia.</p>}

            {!loading && !error && users.length > 0 && (
              <>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Adres e-mail</th>
                      <th>Imię i nazwisko</th>
                      <th>Rola</th>
                      <th>Akcje</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <>
                        <tr key={user.id}>
                          <td>
                            <span className="id-color">{user.id}</span>
                          </td>
                          <td>{user.email}</td>
                          <td>
                            {user.first_name} {user.last_name}
                          </td>
                          <td>{user.role}</td>
                          <td>
                            <button className="btn btn-gray" onClick={() => handleExpandRow(user.id)}>
                              {expandedRow === user.id ? 'Ukryj' : 'Szczegóły'}
                            </button>
                            <Link to={`/admin/users/edit/${user.id}`} className="btn btn-yellow">
                              Edytuj
                            </Link>
                            <button onClick={() => handleDeleteClick(user.id, user.email)} className="btn btn-red">
                              Usuń
                            </button>
                          </td>
                        </tr>
                        {expandedRow === user.id && (
                          <tr>
                            <td colSpan="5">
                              <div style={{ padding: '1.5rem', backgroundColor: 'rgba(255, 255, 255, 0.02)', borderRadius: '0.5rem' }}>
                                <h3 style={{ marginTop: 0 }}>Szczegóły użytkownika</h3>
                                <table className="admin-table">
                                  <tbody>
                                    <tr>
                                      <td><strong>ID:</strong></td>
                                      <td>{user.id}</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Email:</strong></td>
                                      <td>{user.email}</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Imię:</strong></td>
                                      <td>{user.first_name}</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Nazwisko:</strong></td>
                                      <td>{user.last_name}</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Rola:</strong></td>
                                      <td>{user.role === 'admin' ? 'Administrator' : 'Użytkownik'}</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Data rejestracji:</strong></td>
                                      <td>{user.created_at}</td>
                                    </tr>
                                  </tbody>
                                </table>
                                <h4 style={{ marginTop: '1.5rem' }}>Aktywny karnet:</h4>
                                {userPasses[user.id] === undefined ? (
                                  <p>Ładowanie...</p>
                                ) : userPasses[user.id] === null ? (
                                  <p>Brak aktywnego karnetu</p>
                                ) : (
                                  <table className="admin-table">
                                    <tbody>
                                      <tr>
                                        <td><strong>Nazwa:</strong></td>
                                        <td>{userPasses[user.id].pass_name}</td>
                                      </tr>
                                      <tr>
                                        <td><strong>Cena:</strong></td>
                                        <td>{userPasses[user.id].pass_price} PLN</td>
                                      </tr>
                                      <tr>
                                        <td><strong>Czas trwania:</strong></td>
                                        <td>{userPasses[user.id].pass_duration_days} dni</td>
                                      </tr>
                                      <tr>
                                        <td><strong>Data zakupu:</strong></td>
                                        <td>{userPasses[user.id].purchase_date}</td>
                                      </tr>
                                      <tr>
                                        <td><strong>Wazny do:</strong></td>
                                        <td>{userPasses[user.id].valid_until}</td>
                                      </tr>
                                    </tbody>
                                  </table>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    ))}
                  </tbody>
                </table>

                <div className="actions pagination">
                  <button
                    className="btn btn-gray"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Poprzednia
                  </button>
                  <p>
                    Strona {currentPage} z {totalPages}
                  </p>
                  <button
                    className="btn btn-gray"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Następna
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
