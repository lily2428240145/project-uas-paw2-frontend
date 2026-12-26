
import axios from 'axios';

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Menambahkan token JWT untuk request yang membutuhkan autentikasi
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ==============================
// AUTH
// ==============================

// Login
export const loginUser = async (data) => {
  const response = await api.post('/auth/login', data);
  return response.data;
};

// Register
export const registerUser = async (data) => {
  const response = await api.post('/auth/register', data);
  return response.data;
};

// ==============================
// CART / KERANJANG BELANJA
// ==============================

// Mengambil keranjang milik user
export const getCart = async () => {
  const response = await api.get('/cart');
  return response.data;
};

// Menambahkan produk ke keranjang
export const addToCart = async (produk, jumlah = 1) => {
  const response = await api.post('/cart', {
    produk,
    jumlah,
  });
  return response.data;
};

// Mengubah jumlah produk di keranjang
export const updateCartItem = async (productId, jumlah) => {
  const response = await api.put(`/cart/${productId}`, {
    jumlah,
  });
  return response.data;
};

// Menghapus produk dari keranjang
export const removeCartItem = async (productId) => {
  const response = await api.delete(`/cart/${productId}`);
  return response.data;
};

export default api;
