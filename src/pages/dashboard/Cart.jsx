
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, Package } from 'lucide-react';
import api from '../../services/api';
import './Cart.css';

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await api.get('/cart');
      setCart(response.data.items || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengambil keranjang.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const formatRupiah = (harga) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(harga || 0);

  const updateQuantity = async (productId, jumlah) => {
    try {
      if (jumlah < 1) return;

      await api.put(`/cart/${productId}`, { jumlah });
      await fetchCart();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengubah jumlah produk.');
    }
  };

  const deleteItem = async (productId) => {
    if (!window.confirm('Hapus produk ini dari keranjang?')) return;

    try {
      await api.delete(`/cart/${productId}`);
      await fetchCart();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus produk.');
    }
  };

  const totalHarga = cart.reduce((total, item) => {
    return total + (item.produk?.harga || 0) * item.jumlah;
  }, 0);

  if (loading) {
    return <div className="cart-loading">Memuat keranjang...</div>;
  }

  return (
    <main className="cart-page">
      <header className="cart-header">
        <div className="cart-brand">
          <div className="cart-brand-symbol">A</div>
          <div>
            <h2>ATKMART</h2>
            <span>THE ART OF PRECISION</span>
          </div>
        </div>

        <button
          className="cart-back-button"
          onClick={() => navigate('/user/dashboard')}
        >
          <ArrowLeft size={18} />
          Kembali Belanja
        </button>
      </header>

      <section className="cart-content">
        <div className="cart-heading">
          <span className="cart-eyebrow">YOUR SELECTION</span>
          <h1>Shopping Cart</h1>
          <p>Periksa kembali produk yang ingin kamu beli.</p>
        </div>

        {error && <div className="cart-error">{error}</div>}

        {cart.length === 0 ? (
          <div className="cart-empty">
            <ShoppingBag size={55} strokeWidth={1} />
            <h2>Keranjang Masih Kosong</h2>
            <p>Yuk, temukan produk yang kamu butuhkan!</p>
            <button onClick={() => navigate('/user/dashboard')}>
              Mulai Belanja
            </button>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cart.map((item) => {
                const product = item.produk;

                if (!product) return null;

                return (
                  <article className="cart-item" key={product._id}>
                    <div className="cart-item-image">
                      {product.gambar ? (
                        <img src={product.gambar} alt={product.namaProduk} />
                      ) : (
                        <Package size={42} />
                      )}
                    </div>

                    <div className="cart-item-info">
                      <span>{product.kategori?.namaKategori || 'Produk ATK'}</span>
                      <h3>{product.namaProduk}</h3>
                      <strong>{formatRupiah(product.harga)}</strong>

                      <div className="cart-quantity">
                        <button
                          onClick={() =>
                            updateQuantity(product._id, item.jumlah - 1)
                          }
                          disabled={item.jumlah <= 1}
                        >
                          <Minus size={15} />
                        </button>

                        <span>{item.jumlah}</span>

                        <button
                          onClick={() =>
                            updateQuantity(product._id, item.jumlah + 1)
                          }
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-actions">
                      <strong>
                        {formatRupiah(product.harga * item.jumlah)}
                      </strong>

                      <button
                        className="cart-delete"
                        onClick={() => deleteItem(product._id)}
                        title="Hapus produk"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <aside className="cart-summary">
              <span>ORDER SUMMARY</span>
              <h2>Ringkasan Belanja</h2>

              <div className="cart-summary-row">
                <span>Total Produk</span>
                <strong>
                  {cart.reduce((total, item) => total + item.jumlah, 0)} item
                </strong>
              </div>

              <div className="cart-summary-row cart-total">
                <span>Total Harga</span>
                <strong>{formatRupiah(totalHarga)}</strong>
              </div>

              <button
                className="cart-checkout-button"
                onClick={() => navigate('/user/checkout')}
              >
                LANJUT CHECKOUT
              </button>
            </aside>
          </div>
        )}
      </section>

      <footer className="cart-footer">
        <span>ATKMART © 2026</span>
        <span>THE ART OF PRECISION</span>
      </footer>
    </main>
  );
}

export default Cart;
