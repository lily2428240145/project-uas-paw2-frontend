
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    Tags,
    Boxes,
    ShoppingBag,
    CreditCard,
    Users,
    LogOut,
    RefreshCw,
    TrendingUp,
    Clock,
    CheckCircle,
    AlertCircle,
} from 'lucide-react';

import {
    getProducts,
    getCategories,
    getStocks,
    getOrders,
    getTransactions,
} from '../../services/api';

import './AdminDashboard.css';
import AdminProducts from './AdminProducts';
import AdminCategories from './AdminCategories';
import AdminStocks from './AdminStocks';
import AdminOrders from './AdminOrders';
import AdminTransactions from './AdminTransactions';

function AdminDashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const [activeMenu, setActiveMenu] = useState('dashboard');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [stocks, setStocks] = useState([]);
    const [orders, setOrders] = useState([]);
    const [transactions, setTransactions] = useState([]);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError('');

            const [
                productResponse,
                categoryResponse,
                stockResponse,
                orderResponse,
                transactionResponse,
            ] = await Promise.all([
                getProducts({ limit: 100 }),
                getCategories(),
                getStocks(),
                getOrders({ limit: 100 }),
                getTransactions({ limit: 100 }),
            ]);

            setProducts(productResponse.data || []);
            setCategories(
                Array.isArray(categoryResponse)
                    ? categoryResponse
                    : categoryResponse.data || []
            );
            setStocks(Array.isArray(stockResponse) ? stockResponse : stockResponse.data || []);
            setOrders(orderResponse.data || []);
            setTransactions(transactionResponse.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Gagal mengambil data dashboard. Silakan coba lagi.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const handleLogout = () => {
        const confirmLogout = window.confirm('Yakin ingin keluar dari ATKMart?');

        if (confirmLogout) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login', { replace: true });
        }
    };

    const formatRupiah = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(value || 0);
    };

    const formatDate = (date) => {
        if (!date) return '-';

        return new Date(date).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const totalStock = stocks.reduce(
        (total, stock) => total + (stock.jumlahStok || 0),
        0
    );

    const totalRevenue = transactions
        .filter((transaction) => transaction.statusPembayaran === 'Berhasil')
        .reduce(
            (total, transaction) => total + (transaction.jumlahPembayaran || 0),
            0
        );

    const pendingOrders = orders.filter(
        (order) => order.status === 'Menunggu Pembayaran'
    ).length;

    const completedOrders = orders.filter(
        (order) => order.status === 'Selesai'
    ).length;

    const recentOrders = [...orders]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'products', label: 'Produk', icon: Package },
        { id: 'categories', label: 'Kategori', icon: Tags },
        { id: 'stocks', label: 'Stok Barang', icon: Boxes },
        { id: 'orders', label: 'Pesanan', icon: ShoppingBag },
        { id: 'transactions', label: 'Transaksi', icon: CreditCard },
    ];

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="admin-brand">
                    <div className="admin-brand-icon">A</div>
                    <div>
                        <h2>ATK<span>MART</span></h2>
                        <p>ADMINISTRATION</p>
                    </div>
                </div>

                <div className="admin-profile">
                    <div className="admin-avatar">
                        {user.nama?.charAt(0)?.toUpperCase() || 'A'}
                    </div>
                    <div>
                        <h4>{user.nama || 'Administrator'}</h4>
                        <p>Administrator</p>
                    </div>
                </div>

                <p className="admin-menu-title">MENU UTAMA</p>

                <nav className="admin-navigation">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.id}
                                className={`admin-menu-item ${activeMenu === item.id ? 'active' : ''
                                    }`}
                                onClick={() => setActiveMenu(item.id)}
                            >
                                <Icon size={19} />
                                <span>{item.label}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="admin-sidebar-bottom">
                    <button className="admin-logout" onClick={handleLogout}>
                        <LogOut size={19} />
                        <span>Keluar</span>
                    </button>
                    <p>ATKMart Management System</p>
                    <small>© 2026 ATKMart</small>
                </div>
            </aside>

            <main className="admin-main">
                <header className="admin-topbar">
                    <div>
                        <p>ADMINISTRATION / OVERVIEW</p>
                        <h1>
                            {menuItems.find((item) => item.id === activeMenu)?.label}
                        </h1>
                    </div>

                    <button
                        className="admin-refresh"
                        onClick={loadDashboard}
                        disabled={loading}
                    >
                        <RefreshCw size={17} className={loading ? 'spin' : ''} />
                        <span>Refresh Data</span>
                    </button>
                </header>

                {error && (
                    <div className="admin-error">
                        <AlertCircle size={19} />
                        <span>{error}</span>
                    </div>
                )}

                {activeMenu === 'dashboard' && (
                    <>
                        <section className="admin-welcome">
                            <div>
                                <p className="admin-eyebrow">SYSTEM CONTROL CENTER</p>
                                <h2>Selamat Datang, {user.nama || 'Administrator'}.</h2>
                                <p>
                                    Pantau dan kelola seluruh aktivitas ATKMart melalui
                                    panel administrasi.
                                </p>
                            </div>
                            <div className="admin-welcome-icon">
                                <LayoutDashboard size={48} />
                            </div>
                        </section>

                        {loading ? (
                            <div className="admin-loading">Memuat data dashboard...</div>
                        ) : (
                            <>
                                <section className="admin-stat-grid">
                                    <StatCard
                                        icon={Package}
                                        label="Total Produk"
                                        value={products.length}
                                        detail="Produk terdaftar"
                                    />
                                    <StatCard
                                        icon={Tags}
                                        label="Total Kategori"
                                        value={categories.length}
                                        detail="Kategori tersedia"
                                    />
                                    <StatCard
                                        icon={Boxes}
                                        label="Total Stok"
                                        value={totalStock.toLocaleString('id-ID')}
                                        detail="Unit persediaan"
                                    />
                                    <StatCard
                                        icon={ShoppingBag}
                                        label="Total Pesanan"
                                        value={orders.length}
                                        detail="Pesanan tercatat"
                                    />
                                    <StatCard
                                        icon={CreditCard}
                                        label="Total Pendapatan"
                                        value={formatRupiah(totalRevenue)}
                                        detail="Pembayaran berhasil"
                                    />
                                    <StatCard
                                        icon={Users}
                                        label="Pesanan Selesai"
                                        value={completedOrders}
                                        detail="Transaksi terselesaikan"
                                    />
                                </section>

                                <section className="admin-summary-grid">
                                    <div className="admin-panel">
                                        <div className="admin-panel-heading">
                                            <div>
                                                <h3>Ringkasan Pesanan</h3>
                                                <p>Status aktivitas pesanan</p>
                                            </div>
                                            <ShoppingBag size={21} />
                                        </div>

                                        <div className="admin-order-summary">
                                            <div>
                                                <span className="summary-dot pending"></span>
                                                <span>Menunggu Pembayaran</span>
                                                <strong>{pendingOrders}</strong>
                                            </div>
                                            <div>
                                                <span className="summary-dot processing"></span>
                                                <span>Diproses</span>
                                                <strong>
                                                    {orders.filter((o) => o.status === 'Diproses').length}
                                                </strong>
                                            </div>
                                            <div>
                                                <span className="summary-dot ready"></span>
                                                <span>Siap Diambil</span>
                                                <strong>
                                                    {orders.filter((o) => o.status === 'Siap Diambil').length}
                                                </strong>
                                            </div>
                                            <div>
                                                <span className="summary-dot completed"></span>
                                                <span>Selesai</span>
                                                <strong>{completedOrders}</strong>
                                            </div>
                                            <div>
                                                <span className="summary-dot cancelled"></span>
                                                <span>Dibatalkan</span>
                                                <strong>
                                                    {orders.filter((o) => o.status === 'Dibatalkan').length}
                                                </strong>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="admin-panel revenue-panel">
                                        <div className="admin-panel-heading">
                                            <div>
                                                <h3>Informasi Pendapatan</h3>
                                                <p>Total pembayaran berhasil</p>
                                            </div>
                                            <TrendingUp size={21} />
                                        </div>

                                        <div className="revenue-value">
                                            {formatRupiah(totalRevenue)}
                                        </div>
                                        <div className="revenue-caption">
                                            <CheckCircle size={16} />
                                            Berdasarkan data transaksi berhasil
                                        </div>
                                        <div className="revenue-divider"></div>
                                        <div className="revenue-footer">
                                            <span>Total transaksi berhasil</span>
                                            <strong>
                                                {transactions.filter(
                                                    (t) => t.statusPembayaran === 'Berhasil'
                                                ).length}
                                            </strong>
                                        </div>
                                    </div>
                                </section>

                                <section className="admin-panel admin-recent-panel">
                                    <div className="admin-panel-heading">
                                        <div>
                                            <h3>Pesanan Terbaru</h3>
                                            <p>Lima pesanan terakhir yang masuk</p>
                                        </div>
                                        <Clock size={21} />
                                    </div>

                                    {recentOrders.length === 0 ? (
                                        <div className="admin-empty">
                                            Belum ada data pesanan.
                                        </div>
                                    ) : (
                                        <div className="admin-table-wrapper">
                                            <table className="admin-table">
                                                <thead>
                                                    <tr>
                                                        <th>Pembeli</th>
                                                        <th>Tanggal</th>
                                                        <th>Total</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {recentOrders.map((order) => (
                                                        <tr key={order._id}>
                                                            <td>
                                                                <strong>
                                                                    {order.user?.nama || 'Pengguna'}
                                                                </strong>
                                                                <small>{order.user?.email || '-'}</small>
                                                            </td>
                                                            <td>{formatDate(order.createdAt)}</td>
                                                            <td>{formatRupiah(order.totalHarga)}</td>
                                                            <td>
                                                                <span
                                                                    className={`admin-status status-${order.status
                                                                        ?.toLowerCase()
                                                                        .replaceAll(' ', '-')}`}
                                                                >
                                                                    {order.status}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </section>
                            </>
                        )}
                    </>
                )}



                {activeMenu === 'products' && <AdminProducts />}

                {activeMenu === 'categories' && <AdminCategories />}

                {activeMenu === 'stocks' && <AdminStocks />}

                {activeMenu === 'orders' && <AdminOrders />}

                {activeMenu === 'transactions' && <AdminTransactions />}

                {activeMenu !== 'dashboard' &&
                    activeMenu !== 'products' &&
                    activeMenu !== 'categories' &&
                    activeMenu !== 'stocks' && 
                    activeMenu !== 'orders' && 
                    activeMenu !== 'transactions' && (
                        <section className="admin-panel admin-coming-soon">
                            <div className="coming-soon-icon">
                                {(() => {
                                    const Icon = menuItems.find(
                                        (item) => item.id === activeMenu
                                    )?.icon || Package;

                                    return <Icon size={38} />;
                                })()}
                            </div>

                            <h2>
                                Manajemen {menuItems.find(
                                    (item) => item.id === activeMenu
                                )?.label}
                            </h2>

                            <p>
                                Halaman ini akan kita lengkapi pada tahap berikutnya.
                            </p>
                        </section>
                    )}


            </main>
        </div>
    );
}

function StatCard({ icon: Icon, label, value, detail }) {
    return (
        <div className="admin-stat-card">
            <div className="admin-stat-top">
                <span>{label}</span>
                <div className="admin-stat-icon">
                    <Icon size={20} />
                </div>
            </div>
            <h2>{value}</h2>
            <p>{detail}</p>
        </div>
    );
}

export default AdminDashboard;
