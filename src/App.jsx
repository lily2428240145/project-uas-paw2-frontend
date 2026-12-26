
import { Navigate, Routes, Route } from 'react-router-dom';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import UserDashboard from './pages/dashboard/UserDashboard';
import ProductDetail from './pages/dashboard/ProductDetail';
import Cart from './pages/dashboard/Cart';
import Checkout from './pages/dashboard/Checkout';
import OrderHistory from './pages/dashboard/OrderHistory';

// Memeriksa login dan role pengguna
function RoleRoute({ allowedRole, children }) {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard'}
        replace
      />
    );
  }

  return children;
}

// Dashboard Admin sementara
function AdminDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <main className="dashboard-placeholder">
      <h1>ATKMart Admin Dashboard</h1>
      <p>Selamat datang, {user.nama}!</p>
      <p>Role: Administrator</p>
    </main>
  );
}

function App() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const dashboardPath = !token || !user
    ? '/login'
    : user.role === 'admin'
      ? '/admin/dashboard'
      : '/user/dashboard';

  return (
    <Routes>
      <Route path="/" element={<Navigate to={dashboardPath} replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/dashboard"
        element={<Navigate to={dashboardPath} replace />}
      />

      <Route
        path="/admin/dashboard"
        element={
          <RoleRoute allowedRole="admin">
            <AdminDashboard />
          </RoleRoute>
        }
      />

      <Route
        path="/user/dashboard"
        element={
          <RoleRoute allowedRole="user">
            <UserDashboard />
          </RoleRoute>
        }
      />

      <Route
        path="/user/products/:id"
        element={
          <RoleRoute allowedRole="user">
            <ProductDetail />
          </RoleRoute>
        }
      />

      <Route
        path="/user/cart"
        element={
          <RoleRoute allowedRole="user">
            <Cart />
          </RoleRoute>
        }
      />

      <Route
        path="/user/checkout"
        element={
          <RoleRoute allowedRole="user">
            <Checkout />
          </RoleRoute>
        }
      />

      <Route
        path="/user/orders"
        element={
          <RoleRoute allowedRole="user">
            <OrderHistory />
          </RoleRoute>
        }
      />

      <Route path="*" element={<Navigate to={dashboardPath} replace />} />
    </Routes>
  );
}

export default App;
