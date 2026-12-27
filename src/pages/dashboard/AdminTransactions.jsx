
import { useEffect, useState } from 'react';
import {
  Search,
  RefreshCw,
  ReceiptText,
  Eye,
  X,
  CalendarDays,
  User,
  CreditCard,
  Package,
  Wallet,
} from 'lucide-react';

import {
  getTransactions,
  getTransactionById,
} from '../../services/api';

import './AdminTransactions.css';

const PAYMENT_STATUSES = ['Menunggu', 'Berhasil', 'Gagal'];

function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua Status');

  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const formatRupiah = (value) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(value || 0);

  const formatDate = (date) => {
    if (!date) return '-';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return '-';

    return parsedDate.toLocaleString('id-ID', {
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

  const loadTransactions = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getTransactions({ limit: 100 });

      setTransactions(response.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const openDetail = async (transaction) => {
    try {
      setDetailLoading(true);
      setSelectedTransaction(transaction);

      const response = await getTransactionById(transaction._id);

      setSelectedTransaction(response.data || response);
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setSelectedTransaction(null);
  };

  const getStatusClass = (status) => {
    const classes = {
      Menunggu: 'transaction-status waiting',
      Berhasil: 'transaction-status success',
      Gagal: 'transaction-status failed',
    };

    return classes[status] || 'transaction-status';
  };

  const filteredTransactions = transactions.filter((transaction) => {
    const order = transaction.pesanan || {};
    const customer = order.user || {};

    const keyword = search.toLowerCase();

    const matchesSearch =
      (customer.nama || '').toLowerCase().includes(keyword) ||
      (customer.email || '').toLowerCase().includes(keyword) ||
      String(order._id || '').toLowerCase().includes(keyword) ||
      String(transaction._id || '').toLowerCase().includes(keyword);

    const matchesStatus =
      statusFilter === 'Semua Status' ||
      transaction.statusPembayaran === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const successfulTransactions = transactions.filter(
    (transaction) => transaction.statusPembayaran === 'Berhasil'
  );

  const waitingTransactions = transactions.filter(
    (transaction) => transaction.statusPembayaran === 'Menunggu'
  );

  const failedTransactions = transactions.filter(
    (transaction) => transaction.statusPembayaran === 'Gagal'
  );

  const totalSuccessful = successfulTransactions.reduce(
    (total, transaction) =>
      total + Number(transaction.jumlahPembayaran || 0),
    0
  );

  return (
    <div className="admin-transactions">
      <div className="transactions-page-header">
        <div>
          <span className="transactions-eyebrow">
            PAYMENT MANAGEMENT
          </span>

          <h2>Manajemen Transaksi</h2>

          <p>
            Pantau pembayaran dan riwayat transaksi pelanggan ATKMart.
          </p>
        </div>

        <button
          className="transactions-refresh-btn"
          type="button"
          onClick={loadTransactions}
        >
          <RefreshCw size={17} />
          Refresh Data
        </button>
      </div>

      <div className="transactions-summary">
        <div className="transactions-summary-card">
          <div className="transactions-summary-icon">
            <ReceiptText size={23} />
          </div>

          <div>
            <span>Total Transaksi</span>
            <h3>{transactions.length}</h3>
          </div>
        </div>

        <div className="transactions-summary-card">
          <div className="transactions-summary-icon success-icon">
            <CreditCard size={23} />
          </div>

          <div>
            <span>Transaksi Berhasil</span>
            <h3>{successfulTransactions.length}</h3>
          </div>
        </div>

        <div className="transactions-summary-card">
          <div className="transactions-summary-icon waiting-icon">
            <CalendarDays size={23} />
          </div>

          <div>
            <span>Menunggu</span>
            <h3>{waitingTransactions.length}</h3>
          </div>
        </div>

        <div className="transactions-summary-card">
          <div className="transactions-summary-icon failed-icon">
            <Wallet size={23} />
          </div>

          <div>
            <span>Total Pembayaran Berhasil</span>
            <h3>{formatRupiah(totalSuccessful)}</h3>
          </div>
        </div>
      </div>

      <div className="transactions-content">
        <div className="transactions-toolbar">
          <div>
            <h3>Daftar Transaksi</h3>
            <p>Seluruh catatan pembayaran pelanggan.</p>
          </div>

          <div className="transactions-filters">
            <div className="transactions-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Cari pelanggan atau ID transaksi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>Semua Status</option>

              {PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="transactions-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="transactions-empty">
            Memuat data transaksi...
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="transactions-empty">
            <ReceiptText size={42} />

            <h3>Transaksi tidak ditemukan</h3>

            <p>
              Belum ada transaksi yang sesuai dengan pencarian.
            </p>
          </div>
        ) : (
          <div className="transactions-table-wrapper">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Pelanggan</th>
                  <th>ID Pesanan</th>
                  <th>Metode Pembayaran</th>
                  <th>Jumlah Pembayaran</th>
                  <th>Status</th>
                  <th>Tanggal Pembayaran</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction, index) => {
                  const order = transaction.pesanan || {};
                  const customer = order.user || {};

                  return (
                    <tr key={transaction._id}>
                      <td>{index + 1}</td>

                      <td>
                        <div className="transactions-customer">
                          <strong>
                            {customer.nama || 'Pelanggan'}
                          </strong>

                          <span>
                            {customer.email || '-'}
                          </span>
                        </div>
                      </td>

                      <td className="transactions-id">
                        {order._id
                          ? String(order._id).slice(-8).toUpperCase()
                          : '-'}
                      </td>

                      <td>{transaction.metodePembayaran || '-'}</td>

                      <td className="transactions-price">
                        {formatRupiah(transaction.jumlahPembayaran)}
                      </td>

                      <td>
                        <span className={getStatusClass(transaction.statusPembayaran)}>
                          {transaction.statusPembayaran || '-'}
                        </span>
                      </td>

                      <td>
                        {formatDate(transaction.tanggalPembayaran)}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="transactions-detail-btn"
                          onClick={() => openDetail(transaction)}
                        >
                          <Eye size={16} />
                          Detail
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedTransaction && (
        <div
          className="transactions-modal-overlay"
          onClick={closeDetail}
        >
          <div
            className="transactions-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="transactions-modal-header">
              <div>
                <span>TRANSACTION DETAILS</span>
                <h3>Detail Transaksi</h3>
                <p>ID: {selectedTransaction._id}</p>
              </div>

              <button
                type="button"
                className="transactions-close-btn"
                onClick={closeDetail}
              >
                <X size={21} />
              </button>
            </div>

            {detailLoading ? (
              <div className="transactions-empty">
                Memuat detail transaksi...
              </div>
            ) : (
              <>
                <div className="transactions-detail-section">
                  <h4>
                    <User size={17} />
                    Informasi Pelanggan
                  </h4>

                  <div className="transactions-detail-info">
                    <div>
                      <span>Nama</span>
                      <strong>
                        {selectedTransaction.pesanan?.user?.nama || '-'}
                      </strong>
                    </div>

                    <div>
                      <span>Email</span>
                      <strong>
                        {selectedTransaction.pesanan?.user?.email || '-'}
                      </strong>
                    </div>

                    <div>
                      <span>ID Pesanan</span>
                      <strong>
                        {selectedTransaction.pesanan?._id || '-'}
                      </strong>
                    </div>

                    <div>
                      <span>Tanggal Transaksi</span>
                      <strong>
                        {formatDate(selectedTransaction.createdAt)}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="transactions-detail-section">
                  <h4>
                    <CreditCard size={17} />
                    Informasi Pembayaran
                  </h4>

                  <div className="transactions-detail-info">
                    <div>
                      <span>Metode Pembayaran</span>
                      <strong>
                        {selectedTransaction.metodePembayaran || '-'}
                      </strong>
                    </div>

                    <div>
                      <span>Tanggal Pembayaran</span>
                      <strong>
                        {formatDate(selectedTransaction.tanggalPembayaran)}
                      </strong>
                    </div>

                    <div>
                      <span>Status Pembayaran</span>
                      <strong>
                        <span className={getStatusClass(selectedTransaction.statusPembayaran)}>
                          {selectedTransaction.statusPembayaran || '-'}
                        </span>
                      </strong>
                    </div>
                  </div>

                  <div className="transactions-grand-total">
                    <span>Jumlah Pembayaran</span>

                    <strong>
                      {formatRupiah(selectedTransaction.jumlahPembayaran)}
                    </strong>
                  </div>
                </div>

                <div className="transactions-detail-section">
                  <h4>
                    <Package size={17} />
                    Ringkasan Pesanan
                  </h4>

                  <div className="transactions-order-summary">
                    <div>
                      <span>Status Pesanan</span>
                      <strong>
                        {selectedTransaction.pesanan?.status || '-'}
                      </strong>
                    </div>

                    <div>
                      <span>Total Pesanan</span>
                      <strong>
                        {formatRupiah(
                          selectedTransaction.pesanan?.totalHarga
                        )}
                      </strong>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminTransactions;
