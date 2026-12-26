
import { useEffect, useState } from 'react';
import { Search, ShoppingBag, LogOut, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './UserDashboard.css';

function UserDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {};

      if (search.trim()) {
        params.nama = search.trim();
      }

      if (selectedCategory) {
        params.kategori = selectedCategory;
      }

      const [productResponse, categoryResponse] = await Promise.all([
        api.get('/products', { params }),
        api.get('/categories')
      ]);

      setProducts(productResponse.data.data || []);
      setCategories(categoryResponse.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Gagal mengambil data produk. Periksa koneksi server.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, selectedCategory]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  const formatRupiah = (harga) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(harga || 0);
  };

  return (
    <div className="user-dashboard">
      <header className="user-navbar">
        <div className="user-brand">
          <div className="user-brand-symbol">A</div>
          <div>
            <h2>ATKMART</h2>
            <span>THE ART OF PRECISION</span>
          </div>
        </div>

        <nav className="user-nav-menu">
          <a href="#home" className="active">Home</a>
          <a href="#products">Products</a>
          <a
            href="/user/orders"
            onClick={(e) => {
              e.preventDefault();
              navigate('/user/orders');
            }}
          >
            Riwayat
          </a>
        </nav>

        <div className="user-nav-actions">
          <button
            className="user-cart-button"
            onClick={() => navigate('/user/cart')}
            title="Keranjang"
          >
            <ShoppingBag size={19} />
          </button>

          <span className="user-name">{user.nama || 'User'}</span>

          <button
            className="user-logout-button"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main>
        <section className="user-hero" id="home">
          <div className="user-hero-content">
            <span className="user-eyebrow">WELCOME TO ATKMART</span>
            <h1>Everything You Need,<br />All in One Place.</h1>
            <p>
              Temukan berbagai kebutuhan alat tulis dan perlengkapan
              sekolah maupun kantor dalam satu tempat.
            </p>

            <a href="#products" className="user-hero-button">
              EXPLORE PRODUCTS
            </a>
          </div>

          <div className="user-hero-decoration">
            <Package size={110} strokeWidth={0.8} />
            <span>ATK</span>
          </div>
        </section>

        <section className="user-products-section" id="products">
          <div className="user-section-heading">
            <div>
              <span className="user-eyebrow">OUR COLLECTION</span>
              <h2>Discover Products</h2>
              <p>Pilih perlengkapan yang kamu butuhkan.</p>
            </div>

            <span className="user-product-count">
              {products.length} Products
            </span>
          </div>

          <div className="user-product-filters">
            <div className="user-search-box">
              <Search size={19} />
              <input
                type="text"
                placeholder="Cari nama produk..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">Semua Kategori</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.namaKategori}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="user-loading">Memuat produk...</div>
          ) : error ? (
            <div className="user-error">{error}</div>
          ) : products.length === 0 ? (
            <div className="user-empty">
              <Package size={42} />
              <h3>Produk belum ditemukan</h3>
              <p>Coba gunakan kata kunci atau kategori lainnya.</p>
            </div>
          ) : (
            <div className="user-product-grid">
              {products.map((product) => (
                <article className="user-product-card" key={product._id}>
                  <div className="user-product-image">
                    {product.gambar ? (
                      <img
                        src={product.gambar}
                        alt={product.namaProduk}
                      />
                    ) : (
                      <Package size={48} strokeWidth={1} />
                    )}
                  </div>

                  <div className="user-product-info">
                    <span className="user-product-category">
                      {product.kategori?.namaKategori || 'Produk ATK'}
                    </span>

                    <h3>{product.namaProduk}</h3>

                    <p className="user-product-description">
                      {product.deskripsi || 'Perlengkapan berkualitas untuk kebutuhanmu.'}
                    </p>

                    <div className="user-product-bottom">
                      <strong>{formatRupiah(product.harga)}</strong>
                      <button
                        type="button"
                        onClick={() => navigate(`/user/products/${product._id}`)}
                      >
                        DETAIL
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="user-footer">
        <span>ATKMART © 2026</span>
        <span>THE ART OF PRECISION</span>
      </footer>
    </div>
  );
}

export default UserDashboard;
