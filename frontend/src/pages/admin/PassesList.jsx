import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import AdminNav from '../../components/AdminNav'
import api from '../../api'
import { useToast, Toast } from '../../components/Toast'
import { ConfirmModal } from '../../components/ConfirmModal'

export default function PassesList() {
  const [passes, setPasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [expandedRow, setExpandedRow] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const { toast, showToast } = useToast()

  useEffect(() => {
    const fetchPasses = async () => {
      try {
        const { data } = await api.get(`/passes?page=${currentPage}`)
        setPasses(data?.passes ?? [])
        setTotalPages(data?.totalPages ?? 1)
      } catch (error) {
        setError('Błąd podczas pobierania karnetów.')
      } finally {
        setLoading(false)
      }
    }
    fetchPasses()
  }, [currentPage])

  const handleDeleteClick = (passId, passName) => {
    setDeleteConfirm({ passId, passName })
  }

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return

    try {
      await api.delete(`/passes/${deleteConfirm.passId}`)
      const { data } = await api.get(`/passes?page=${currentPage}`)
      setPasses(data?.passes ?? [])
      setTotalPages(data?.totalPages ?? 1)
      showToast('Karnet został pomyślnie usunięty', 'success')
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Nie udało się usunąć karnetu.'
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
        title="Usuwanie karnetu"
        message={`Czy na pewno chcesz usunąć karnet ${deleteConfirm?.passName}?`}
      />
      <main>
        <section className="section">
          <div className="card container">
            <h2>Lista wszystkich karnetów</h2>
            <AdminNav path="passes" />

            {loading && <p>Ładowanie...</p>}
            {error && <p>{error}</p>}
            {!loading && !error && passes.length === 0 && <p>Brak rekordów do wyświetlenia.</p>}

            {!loading && !error && passes.length > 0 && (
              <>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nazwa</th>
                      <th>Cena</th>
                      <th>Czas trwania (dni)</th>
                      <th>Status</th>
                      <th>Akcje</th>
                    </tr>
                  </thead>
                  <tbody>
                    {passes.map((pass) => (
                      <>
                        <tr key={pass.id}>
                          <td>
                            <span className="id-color">{pass.id}</span>
                          </td>
                          <td>{pass.name}</td>
                          <td>{pass.price} PLN</td>
                          <td>{pass.duration_days}</td>
                          <td>{pass.is_active ? 'Aktywny' : 'Nieaktywny'}</td>
                          <td>
                            <button
                              className="btn btn-gray"
                              onClick={() => setExpandedRow(expandedRow === pass.id ? null : pass.id)}
                            >
                              {expandedRow === pass.id ? 'Ukryj' : 'Szczegóły'}
                            </button>
                            <Link to={`/admin/passes/edit/${pass.id}`} className="btn btn-yellow">
                              Edytuj
                            </Link>
                            <button onClick={() => handleDeleteClick(pass.id, pass.name)} className="btn btn-red">
                              Usuń
                            </button>
                          </td>
                        </tr>
                        {expandedRow === pass.id && (
                          <tr>
                            <td colSpan="6">
                              <div style={{ padding: '1.5rem', backgroundColor: 'rgba(255, 255, 255, 0.02)', borderRadius: '0.5rem' }}>
                                <h3 style={{ marginTop: 0 }}>Szczegóły karnetu</h3>
                                <table className="admin-table">
                                  <tbody>
                                    <tr>
                                      <td><strong>ID:</strong></td>
                                      <td>{pass.id}</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Nazwa:</strong></td>
                                      <td>{pass.name}</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Cena:</strong></td>
                                      <td>{pass.price} PLN</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Czas trwania (dni):</strong></td>
                                      <td>{pass.duration_days}</td>
                                    </tr>
                                    <tr>
                                      <td><strong>Status:</strong></td>
                                      <td>{pass.is_active ? 'Aktywny' : 'Nieaktywny'}</td>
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
