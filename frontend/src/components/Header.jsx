import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Header() {
  const { user, logout } = useAuth()

  return (
    <header>
      <h1>
        <Link to="/">Boulderownia.pl</Link>
      </h1>
      <nav>
        <ul>
          {user ? (
            <>
              <li>
                <span>Witaj, {user.first_name}!</span>
              </li>
              <li>
                <Link to="/myprofile">Mój profil</Link>
              </li>
              <li>
                <Link to="/buypass">Kup karnet</Link>
              </li>
              {user.role === 'admin' && (
                <li>
                  <Link to="/admin/users">Panel Admina</Link>
                </li>
              )}
              <li>
                <button onClick={logout} className="btn-orange">
                  Wyloguj
                </button>
              </li>
            </>
          ) : (
            <li>
              <Link to="/auth/login" className="btn-orange">
                Zaloguj
              </Link>
            </li>
          )}
        </ul>
      </nav>
    </header>
  )
}
