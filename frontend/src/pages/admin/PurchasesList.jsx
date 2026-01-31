import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import AdminNav from '../../components/AdminNav'
import api from '../../api'
import { useToast, Toast } from '../../components/Toast'
import { ConfirmModal } from '../../components/ConfirmModal'

export default function PurchasesList() {
  const [purchases, setPurchases] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [expandedRow, setExpandedRow] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const { toast, showToast } = useToast()

  useEffect(() => {
    const fetchPurchases = async () => {
      try {
        const { data } = await api.get(`/purchases?page=${currentPage}`)
        setPurchases(data.purchases)
        setTotalPages(data.totalPages)
      } catch (error) {
        setError('Błąd podczas pobierania zakupów')
      } finally {
        setLoading(false)
      }
    }
    fetchPurchases()
  }, [currentPage])

  const handleDeleteClick = (purchaseId) => {
    setDeleteConfirm(purchaseId)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return

    try {
      await api.delete(`/purchases/${deleteConfirm}`)
      const { data } = await api.get(`/purchases?page=${currentPage}`)
      setPurchases(data.purchases)
      setTotalPages(data.totalPages)
      showToast('Zakup usunięty', 'success')
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Nie udało się usunąć zakupu'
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
        title="Usuwanie zakupu"
        message={`Czy na pewno chcesz usunąć zakup ${deleteConfirm}?`}
      />
      <main>
        <section className="section">
          <div className="card container">
            <h2>Lista wszystkich zakupów</h2>
            <AdminNav path="purchases" />

            {loading && <p>Ładowanie...</p>}
            {error && <p>{error}</p>}
            {!loading && !error && purchases.length === 0 && <p>Brak rekordów do wyświetlenia.</p>}

            {!loading && !error && purchases.length > 0 && (
              <>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Użytkownik</th>
                      <th>Karnet</th>
                      <th>Data zakupu</th>
                      <th>Data ważności</th>
                      <th>Akcje</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchases.map((purchase) => (
                      <>
                        <tr key={purchase.id}>
                          <td>
                            <span className="id-color">{purchase.id}</span>
                          </td>
                          <td>{purchase.user_email}</td>
                          <td>{purchase.pass_name}</td>
                          <td>{purchase.purchase_date}</td>
                          <td>{purchase.valid_until}</td>
                          <td>
                            <button
                              className="btn btn-gray"
                              onClick={() => setExpandedRow(expandedRow === purchase.id ? null : purchase.id)}
                            >
                              {expandedRow === purchase.id ? 'Ukryj' : 'Szczegóły'}
                            </button>
                            <Link to={`/admin/purchases/edit/${purchase.id}`} className="btn btn-yellow">
                              Edytuj
                            </Link>
                            <button onClick={() => handleDeleteClick(purchase.id)} className="btn btn-red">
                              Usuń
                            </button>
                          </td>
                        </tr>
                        {expandedRow === purchase.id && (
                          <tr>
                            <td colSpan="6">
                              <div style={{ padding: '1.5rem', backgroundColor: 'rgba(255, 255, 255, 0.02)', borderRadius: '0.5rem' }}>
                                <h3 style={{ marginTop: 0 }}>Szczegóły zakupu</h3>
                                <table className="admin-table">
                                  <tbody>
                                    <tr>
                                      <td><strong>ID:</strong></td>
                                      <td>{purchase.id}</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Użytkownik:</strong></td>
                                      <td>{purchase.user_email}</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Karnet:</strong></td>
                                      <td>{purchase.pass_name}</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Data zakupu:</strong></td>
                                      <td>{purchase.purchase_date}</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Data ważności:</strong></td>
                                      <td>{purchase.valid_until}</td>
                                    </tr>
                                  </tbody>
                                </table>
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
