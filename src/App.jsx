
import { Navigate, Routes, Route } from 'react-router-dom';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import AdminDashboard from './pages/dashboard/AdminDashboard';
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

      {/* DASHBOARD ADMIN */}
      <Route
        path="/admin/dashboard"
        element={
          <RoleRoute allowedRole="admin">
            <AdminDashboard />
          </RoleRoute>
        }
      />

      {/* DASHBOARD USER */}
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
