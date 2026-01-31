import { createBrowserRouter } from 'react-router-dom'
import Home from './pages/public/Home'
import UsersList from './pages/admin/UsersList'
import AddUserForm from './pages/admin/AddUserForm'
import EditUserForm from './pages/admin/EditUserForm'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ProtectedRoute from './components/ProtectedRoute'
import PassesList from './pages/admin/PassesList'
import AddPassForm from './pages/admin/AddPassForm'
import EditPassForm from './pages/admin/EditPassForm'
import PurchasesList from './pages/admin/PurchasesList'
import AddPurchaseForm from './pages/admin/AddPurchaseForm'
import EditPurchaseForm from './pages/admin/EditPurchaseForm'
import MyProfile from './pages/user/MyProfile'
import BuyPass from './pages/user/BuyPass'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/auth/login',
    element: <Login />,
  },
  {
    path: '/auth/register',
    element: <Register />,
  },
  {
    path: '/admin/users',
    element: (
      <ProtectedRoute requireAdmin>
        <UsersList />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/users/create',
    element: (
      <ProtectedRoute requireAdmin>
        <AddUserForm />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/users/edit/:id',
    element: (
      <ProtectedRoute requireAdmin>
        <EditUserForm />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/passes',
    element: (
      <ProtectedRoute requireAdmin>
        <PassesList />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/passes/create',
    element: (
      <ProtectedRoute requireAdmin>
        <AddPassForm />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/passes/edit/:id',
    element: (
      <ProtectedRoute requireAdmin>
        <EditPassForm />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/purchases',
    element: (
      <ProtectedRoute requireAdmin>
        <PurchasesList />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/purchases/create',
    element: (
      <ProtectedRoute requireAdmin>
        <AddPurchaseForm />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/purchases/edit/:id',
    element: (
      <ProtectedRoute requireAdmin>
        <EditPurchaseForm />
      </ProtectedRoute>
    ),
  },
  {
    path: '/myprofile',
    element: (
      <ProtectedRoute>
        <MyProfile />
      </ProtectedRoute>
    ),
  },
  {
    path: '/buypass',
    element: (
      <ProtectedRoute>
        <BuyPass />
      </ProtectedRoute>
    ),
  },
  {
    path: '*',
    element: <div>Nie znaleziono strony</div>,
  },
])
