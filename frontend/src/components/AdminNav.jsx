import { Link } from 'react-router-dom'

export default function AdminNav({ path }) {
  return (
    <div className="actions">
      <Link to="/admin/users" className="btn btn-gray">
        Użytkownicy
      </Link>
      <Link to="/admin/passes" className="btn btn-gray">
        Karnety
      </Link>
      <Link to="/admin/purchases" className="btn btn-gray">
        Zakupy
      </Link>
      <Link to={`/admin/${path}/create`} className="btn btn-green">
        Dodaj
      </Link>
    </div>
  )
}
