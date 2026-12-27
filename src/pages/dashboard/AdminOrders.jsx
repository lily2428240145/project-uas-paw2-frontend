
import { useEffect, useState } from 'react';
import {
  Search,
  RefreshCw,
  ClipboardList,
  Eye,
  X,
  Package,
  MapPin,
  CalendarDays,
  User,
  Save,
} from 'lucide-react';

import {
  getOrders,
  updateOrderStatus,
} from '../../services/api';

import './AdminOrders.css';

const STATUSES = [
  'Menunggu Pembayaran',
  'Diproses',
  'Siap Diambil',
  'Selesai',
  'Dibatalkan',
];

const NEXT_STATUSES = {
  'Menunggu Pembayaran': ['Dibatalkan'],
  Diproses: ['Siap Diambil', 'Dibatalkan'],
  'Siap Diambil': ['Selesai'],
  Selesai: [],
  Dibatalkan: [],
};

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua Status');

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const formatRupiah = (value) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(value || 0);

  const formatDate = (date) => {
    if (!date) return '-';

    return new Date(date).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getErrorMessage = (err) =>
    err.response?.data?.message ||
    err.message ||
    'Terjadi kesalahan. Silakan coba lagi.';

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getOrders({ limit: 100 });

      setOrders(response.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const openDetail = (order) => {
    setSelectedOrder(order);
    setNewStatus('');
  };

  const closeDetail = () => {
    setSelectedOrder(null);
    setNewStatus('');
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder || !newStatus) {
      alert('Silakan pilih status baru terlebih dahulu.');
      return;
    }

    const confirmed = window.confirm(
      `Ubah status pesanan menjadi "${newStatus}"?`
    );

    if (!confirmed) return;

    try {
      setSaving(true);

      await updateOrderStatus(selectedOrder._id, newStatus);

      alert('Status pesanan berhasil diperbarui!');

      closeDetail();
      await loadOrders();
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const customerName = order.user?.nama || '';
    const customerEmail = order.user?.email || '';
    const orderId = order._id || '';

    const keyword = search.toLowerCase();

    const matchesSearch =
      customerName.toLowerCase().includes(keyword) ||
      customerEmail.toLowerCase().includes(keyword) ||
      orderId.toLowerCase().includes(keyword);

    const matchesStatus =
      statusFilter === 'Semua Status' ||
      order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusClass = (status) => {
    const statusClasses = {
      'Menunggu Pembayaran': 'waiting',
      Diproses: 'processing',
      'Siap Diambil': 'ready',
      Selesai: 'completed',
      Dibatalkan: 'cancelled',
    };

    return `order-status ${statusClasses[status] || ''}`;
  };

  const totalRevenue = orders
    .filter((order) => order.status === 'Selesai')
    .reduce(
      (total, order) => total + Number(order.totalHarga || 0),
      0
    );

  const pendingOrders = orders.filter(
    (order) => order.status === 'Menunggu Pembayaran'
  ).length;

  const processingOrders = orders.filter(
    (order) =>
      order.status === 'Diproses' ||
      order.status === 'Siap Diambil'
  ).length;

  const availableNextStatuses = selectedOrder
    ? NEXT_STATUSES[selectedOrder.status] || []
    : [];

  return (
    <div className="admin-orders">
      <div className="orders-page-header">
        <div>
          <span className="orders-eyebrow">
            ORDER MANAGEMENT
          </span>

          <h2>Manajemen Pesanan</h2>

          <p>
            Kelola pesanan pelanggan dan pantau proses pemesanan.
          </p>
        </div>

        <button
          className="orders-refresh-btn"
          type="button"
          onClick={loadOrders}
        >
          <RefreshCw size={17} />
          Refresh Data
        </button>
      </div>

      <div className="orders-summary">
        <div className="orders-summary-card">
          <div className="orders-summary-icon">
            <ClipboardList size={23} />
          </div>

          <div>
            <span>Total Pesanan</span>
            <h3>{orders.length}</h3>
          </div>
        </div>

        <div className="orders-summary-card">
          <div className="orders-summary-icon waiting-icon">
            <CalendarDays size={23} />
          </div>

          <div>
            <span>Menunggu Pembayaran</span>
            <h3>{pendingOrders}</h3>
          </div>
        </div>

        <div className="orders-summary-card">
          <div className="orders-summary-icon processing-icon">
            <Package size={23} />
          </div>

          <div>
            <span>Sedang Diproses</span>
            <h3>{processingOrders}</h3>
          </div>
        </div>

        <div className="orders-summary-card">
          <div className="orders-summary-icon revenue-icon">
            <Save size={23} />
          </div>

          <div>
            <span>Total Penjualan Selesai</span>
            <h3>{formatRupiah(totalRevenue)}</h3>
          </div>
        </div>
      </div>

      <div className="orders-content">
        <div className="orders-toolbar">
          <div>
            <h3>Daftar Pesanan</h3>
            <p>Seluruh transaksi pesanan pelanggan ATKMart.</p>
          </div>

          <div className="orders-filters">
            <div className="orders-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Cari pelanggan atau ID pesanan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>Semua Status</option>

              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="orders-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="orders-empty">
            Memuat data pesanan...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="orders-empty">
            <ClipboardList size={42} />

            <h3>Pesanan tidak ditemukan</h3>

            <p>
              Belum ada pesanan yang sesuai dengan pencarian.
            </p>
          </div>
        ) : (
          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Pelanggan</th>
                  <th>Tanggal Pesanan</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order, index) => (
                  <tr key={order._id}>
                    <td>{index + 1}</td>

                    <td>
                      <div className="orders-customer">
                        <strong>
                          {order.user?.nama || 'Pelanggan'}
                        </strong>

                        <span>
                          {order.user?.email || '-'}
                        </span>
                      </div>
                    </td>

                    <td>{formatDate(order.createdAt)}</td>

                    <td className="orders-price">
                      {formatRupiah(order.totalHarga)}
                    </td>

                    <td>
                      <span className={getStatusClass(order.status)}>
                        {order.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="orders-detail-btn"
                        onClick={() => openDetail(order)}
                      >
                        <Eye size={16} />
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="orders-modal-overlay">
          <div className="orders-modal">
            <div className="orders-modal-header">
              <div>
                <span>ORDER DETAILS</span>
                <h3>Detail Pesanan</h3>
                <p>
                  ID: {selectedOrder._id}
                </p>
              </div>

              <button
                type="button"
                className="orders-close-btn"
                onClick={closeDetail}
              >
                <X size={21} />
              </button>
            </div>

            <div className="orders-detail-section">
              <h4>
                <User size={17} />
                Informasi Pelanggan
              </h4>

              <div className="orders-detail-info">
                <div>
                  <span>Nama</span>
                  <strong>
                    {selectedOrder.user?.nama || '-'}
                  </strong>
                </div>

                <div>
                  <span>Email</span>
                  <strong>
                    {selectedOrder.user?.email || '-'}
                  </strong>
                </div>

                <div>
                  <span>Tanggal Pesanan</span>
                  <strong>
                    {formatDate(selectedOrder.createdAt)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="orders-detail-section">
              <h4>
                <MapPin size={17} />
                Alamat Pengiriman
              </h4>

              <p className="orders-address">
                {selectedOrder.alamat || '-'}
              </p>
            </div>

            <div className="orders-detail-section">
              <h4>
                <Package size={17} />
                Produk yang Dipesan
              </h4>

              <div className="orders-items">
                {(selectedOrder.items || []).map((item, index) => (
                  <div
                    className="orders-item"
                    key={item._id || `${item.produk}-${index}`}
                  >
                    <div className="orders-item-image">
                      {item.gambar ? (
                        <img
                          src={item.gambar}
                          alt={item.namaProduk || 'Produk'}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <Package size={21} />
                      )}
                    </div>

                    <div className="orders-item-info">
                      <strong>
                        {item.namaProduk || 'Produk'}
                      </strong>

                      <span>
                        {item.jumlah} × {formatRupiah(item.harga)}
                      </span>
                    </div>

                    <strong className="orders-item-total">
                      {formatRupiah(
                        Number(item.jumlah || 0) *
                        Number(item.harga || 0)
                      )}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="orders-grand-total">
                <span>Total Pesanan</span>

                <strong>
                  {formatRupiah(selectedOrder.totalHarga)}
                </strong>
              </div>
            </div>

            <div className="orders-detail-section">
              <h4>Status Pesanan</h4>

              <span className={getStatusClass(selectedOrder.status)}>
                {selectedOrder.status}
              </span>

              {availableNextStatuses.length > 0 ? (
                <div className="orders-status-update">
                  <label>Ubah Status Pesanan</label>

                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    <option value="">Pilih status baru</option>

                    {availableNextStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="orders-save-btn"
                    onClick={handleUpdateStatus}
                    disabled={!newStatus || saving}
                  >
                    <Save size={17} />
                    {saving ? 'Menyimpan...' : 'Simpan Status'}
                  </button>
                </div>
              ) : (
                <p className="orders-terminal-note">
                  Pesanan ini sudah mencapai status akhir dan tidak dapat diubah lagi.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
