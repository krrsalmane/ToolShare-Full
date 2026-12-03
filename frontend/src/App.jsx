import { Navigate, Route, Routes } from 'react-router-dom'
import { ROLES } from './utils/roles'
import ProtectedRoute from './routes/ProtectedRoute'
import AppLayout from './layouts/AppLayout'
import LoginPage from './pages/LoginPage'
import ToolsPage from './pages/ToolsPage'
import StoresPage from './pages/StoresPage'
import UsersPage from './pages/UsersPage'
import ClientsPage from './pages/ClientsPage'
import ReservationsPage from './pages/ReservationsPage'
import MovementsPage from './pages/MovementsPage'
import CatalogPage from './pages/CatalogPage'
import MyReservationsPage from './pages/MyReservationsPage'
import DashboardPage from './pages/DashboardPage'
import ToolDetailsPage from './pages/ToolDetailsPage'
import SetupPage from './pages/SetupPage'
import ProfilePage from './pages/ProfilePage'
import './App.css'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/setup" element={<SetupPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route element={<ProtectedRoute roles={[ROLES.ADMIN]} />}>
            <Route path="stores" element={<StoresPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="admin/tools" element={<ToolsPage />} />
            <Route path="admin/reservations" element={<ReservationsPage />} />
            <Route path="admin/movements" element={<MovementsPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={[ROLES.GESTIONNAIRE]} />}>
            <Route path="tools" element={<ToolsPage />} />
            <Route path="clients" element={<ClientsPage />} />
            <Route path="manager/reservations" element={<ReservationsPage />} />
            <Route path="manager/movements" element={<MovementsPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={[ROLES.UTILISATEUR]} />}>
            <Route path="catalog" element={<CatalogPage />} />
            <Route path="catalog/:toolId" element={<ToolDetailsPage />} />
            <Route path="my-reservations" element={<MyReservationsPage />} />
            <Route path="my-loans" element={<MyReservationsPage view="loans" />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
