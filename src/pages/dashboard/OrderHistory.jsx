
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, ShoppingBag, Clock } from 'lucide-react';
import api from '../../services/api';
import './OrderHistory.css';

function OrderHistory() {
  const navigate = useNavigate();
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const successMessage = location.state?.successMessage;

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get('/orders');
        setOrders(response.data.data || []);
        setError('');
      } catch (err) {
        setError(
          err.response?.data?.message || 'Gagal mengambil riwayat pesanan.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatRupiah = (harga) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(harga || 0);

  const formatTanggal = (tanggal) =>
    new Date(tanggal).toLocaleString('id-ID', {
      dateStyle: 'long',
      timeStyle: 'short',
    });

  return (
    <main className="order-history-page">
      <header className="order-history-header">
        <div className="order-history-brand">
          <div className="order-history-brand-symbol">A</div>
          <div>
            <h2>ATKMART</h2>
            <span>THE ART OF PRECISION</span>
          </div>
        </div>

        <button
          className="order-history-back"
          onClick={() => navigate('/user/dashboard')}
        >
          <ArrowLeft size={18} />
          Kembali Belanja
        </button>
      </header>

      <section className="order-history-content">
        <div className="order-history-heading">
          <span>YOUR PURCHASES</span>
          <h1>Riwayat Pesanan</h1>
          <p>Pantau pesanan dan status pembelianmu di sini.</p>
        </div>

        {successMessage && (
          <div className="order-success-message">
            <ShoppingBag size={20} />
            <div>
              <strong>Pesanan Berhasil Dibuat!</strong>
              <p>{successMessage}</p>
            </div>
          </div>
        )}

        {error && <div className="order-history-error">{error}</div>}

        {loading ? (
          <div className="order-history-loading">
            Memuat riwayat pesanan...
          </div>
        ) : orders.length === 0 ? (
          <div className="order-history-empty">
            <Package size={55} strokeWidth={1} />
            <h2>Belum Ada Pesanan</h2>
            <p>Pesanan yang kamu buat akan muncul di halaman ini.</p>
            <button onClick={() => navigate('/user/dashboard')}>
              Mulai Belanja
            </button>
          </div>
        ) : (
          <div className="order-history-list">
            {orders.map((order) => (
              <article className="order-history-card" key={order._id}>
                <div className="order-card-header">
                  <div>
                    <span className="order-card-label">NOMOR PESANAN</span>
                    <strong>#{order._id}</strong>
                  </div>

                  <span className={`order-status ${order.status?.toLowerCase().replaceAll(' ', '-')}`}>
                    {order.status}
                  </span>
                </div>

                <div className="order-card-date">
                  <Clock size={15} />
                  {formatTanggal(order.createdAt)}
                </div>

                <div className="order-card-products">
                  {order.items?.map((item, index) => (
                    <div
                      className="order-card-product"
                      key={item._id || `${order._id}-${index}`}
                    >
                      <div className="order-product-image">
                        {item.gambar ? (
                          <img src={item.gambar} alt={item.namaProduk} />
                        ) : (
                          <Package size={28} />
                        )}
                      </div>

                      <div className="order-product-info">
                        <strong>{item.namaProduk}</strong>
                        <span>
                          {item.jumlah} x {formatRupiah(item.harga)}
                        </span>
                      </div>

                      <strong>
                        {formatRupiah(item.jumlah * item.harga)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="order-card-address">
                  <span>ALAMAT PENGIRIMAN</span>
                  <p>{order.alamat}</p>
                </div>

                <div className="order-card-total">
                  <span>Total Pesanan</span>
                  <strong>{formatRupiah(order.totalHarga)}</strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="order-history-footer">
        <span>ATKMART © 2026</span>
        <span>THE ART OF PRECISION</span>
      </footer>
    </main>
  );
}

export default OrderHistory;
