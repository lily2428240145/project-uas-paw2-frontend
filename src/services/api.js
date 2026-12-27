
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

export const loginUser = async (data) => {
  const response = await api.post('/auth/login', data);
  return response.data;
};

export const registerUser = async (data) => {
  const response = await api.post('/auth/register', data);
  return response.data;
};

// ==============================
// CATEGORY / KATEGORI
// ==============================

export const getCategories = async () => {
  const response = await api.get('/categories');
  return response.data;
};

export const createCategory = async (data) => {
  const response = await api.post('/categories', data);
  return response.data;
};

export const updateCategory = async (id, data) => {
  const response = await api.put(`/categories/${id}`, data);
  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await api.delete(`/categories/${id}`);
  return response.data;
};

// ==============================
// PRODUCT / PRODUK
// ==============================

export const getProducts = async (params = {}) => {
  const response = await api.get('/products', { params });
  return response.data;
};

export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

export const createProduct = async (data) => {
  const response = await api.post('/products', data);
  return response.data;
};

export const updateProduct = async (id, data) => {
  const response = await api.put(`/products/${id}`, data);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};

// ==============================
// STOCK / STOK
// ==============================

export const getStocks = async () => {
  const response = await api.get('/stocks');
  return response.data;
};

export const getStockByProduct = async (productId) => {
  const response = await api.get(`/stocks/${productId}`);
  return response.data;
};

export const createStock = async (data) => {
  const response = await api.post('/stocks', data);
  return response.data;
};

export const updateStock = async (productId, data) => {
  const response = await api.put(`/stocks/${productId}`, data);
  return response.data;
};

// ==============================
// CART / KERANJANG BELANJA
// ==============================

export const getCart = async () => {
  const response = await api.get('/cart');
  return response.data;
};

export const addToCart = async (produk, jumlah = 1) => {
  const response = await api.post('/cart', {
    produk,
    jumlah,
  });
  return response.data;
};

export const updateCartItem = async (productId, jumlah) => {
  const response = await api.put(`/cart/${productId}`, {
    jumlah,
  });
  return response.data;
};

export const removeCartItem = async (productId) => {
  const response = await api.delete(`/cart/${productId}`);
  return response.data;
};

// ==============================
// ORDER / PESANAN
// ==============================

export const getOrders = async (params = {}) => {
  const response = await api.get('/orders', { params });
  return response.data;
};

export const getOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await api.put(`/orders/${id}/status`, {
    status,
  });
  return response.data;
};

// ==============================
// TRANSACTION / TRANSAKSI
// ==============================

export const getTransactions = async (params = {}) => {
  const response = await api.get('/transactions', { params });
  return response.data;
};

export const getTransactionById = async (id) => {
  const response = await api.get(`/transactions/${id}`);
  return response.data;
};

export const payOrder = async (pesanan, metodePembayaran) => {
  const response = await api.post('/transactions/pay', {
    pesanan,
    metodePembayaran,
  });
  return response.data;
};

export default api;
