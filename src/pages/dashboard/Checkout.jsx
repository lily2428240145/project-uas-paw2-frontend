
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Package, ShoppingBag } from 'lucide-react';
import api from '../../services/api';
import './Checkout.css';

function Checkout() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [alamat, setAlamat] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await api.get('/cart');
        const items = response.data.items || [];

        setCart(items);

        if (items.length === 0) {
          setError('Keranjang kamu masih kosong.');
        }
      } catch (err) {
        setError(
          err.response?.data?.message || 'Gagal mengambil data keranjang.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  const formatRupiah = (harga) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(harga || 0);

  const totalHarga = cart.reduce(
    (total, item) =>
      total + (item.produk?.harga || 0) * item.jumlah,
    0
  );

  const handleCheckout = async (e) => {
    e.preventDefault();

    if (!alamat.trim()) {
      setError('Alamat pengiriman wajib diisi.');
      return;
    }

    if (cart.length === 0) {
      setError('Keranjang masih kosong.');
      return;
    }

    try {
      setProcessing(true);
      setError('');

      const response = await api.post('/orders/checkout', {
        alamat: alamat.trim(),
      });

      navigate('/user/orders', {
        state: {
          successMessage: response.data.message,
          order: response.data.data,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Checkout gagal. Silakan coba lagi.'
      );
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="checkout-loading">Memuat data checkout...</div>;
  }

  return (
    <main className="checkout-page">
      <header className="checkout-header">
        <div className="checkout-brand">
          <div className="checkout-brand-symbol">A</div>
          <div>
            <h2>ATKMART</h2>
            <span>THE ART OF PRECISION</span>
          </div>
        </div>

        <button
          className="checkout-back-button"
          onClick={() => navigate('/user/cart')}
        >
          <ArrowLeft size={18} />
          Kembali ke Keranjang
        </button>
      </header>

      <section className="checkout-content">
        <div className="checkout-heading">
          <span>COMPLETE YOUR ORDER</span>
          <h1>Checkout</h1>
          <p>Pastikan alamat dan pesananmu sudah benar.</p>
        </div>

        {error && (
          <div className="checkout-error">{error}</div>
        )}

        <form onSubmit={handleCheckout}>
          <div className="checkout-layout">
            <section className="checkout-form-card">
              <h2>
                <MapPin size={20} />
                Alamat Pengiriman
              </h2>

              <label htmlFor="alamat">Alamat Lengkap</label>
              <textarea
                id="alamat"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Masukkan nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota, dan kode pos..."
                maxLength={500}
                rows={6}
                required
              />

              <span className="checkout-character-count">
                {alamat.length}/500 karakter
              </span>

              <div className="checkout-info">
                Pastikan alamat yang dimasukkan benar agar pesanan dapat
                diproses dengan lancar.
              </div>
            </section>

            <aside className="checkout-summary">
              <h2>
                <ShoppingBag size={20} />
                Ringkasan Pesanan
              </h2>

              {cart.map((item) => {
                const product = item.produk;

                if (!product) return null;

                return (
                  <div className="checkout-product" key={product._id}>
                    <div className="checkout-product-image">
                      {product.gambar ? (
                        <img src={product.gambar} alt={product.namaProduk} />
                      ) : (
                        <Package size={30} />
                      )}
                    </div>

                    <div className="checkout-product-info">
                      <strong>{product.namaProduk}</strong>
                      <span>{item.jumlah} x {formatRupiah(product.harga)}</span>
                    </div>

                    <strong>
                      {formatRupiah(product.harga * item.jumlah)}
                    </strong>
                  </div>
                );
              })}

              <div className="checkout-total">
                <span>Total Pembayaran</span>
                <strong>{formatRupiah(totalHarga)}</strong>
              </div>

              <button
                type="submit"
                className="checkout-submit-button"
                disabled={processing || cart.length === 0}
              >
                {processing ? 'MEMPROSES...' : 'BUAT PESANAN'}
              </button>

              <p className="checkout-note">
                Stok akan diperiksa kembali ketika pesanan dibuat.
              </p>
            </aside>
          </div>
        </form>
      </section>

      <footer className="checkout-footer">
        <span>ATKMART © 2026</span>
        <span>THE ART OF PRECISION</span>
      </footer>
    </main>
  );
}

export default Checkout;
