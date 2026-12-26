
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Package,
  ShoppingBag,
  Zap,
  CheckCircle
} from 'lucide-react';
import api from '../../services/api';
import './ProductDetail.css';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  const formatRupiah = (harga) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(harga || 0);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.get(`/products/${id}`);
        setProduct(response.data);

        try {
          const stockResponse = await api.get(`/stocks/${id}`);
          setStock(stockResponse.data.jumlahStok);
        } catch {
          setStock(null);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || 'Gagal mengambil detail produk.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = async (buyNow = false) => {
    if (stock === 0) {
      setMessage('Maaf, stok produk sedang habis.');
      return;
    }

    try {
      setAdding(true);
      setMessage('');

      await api.post('/cart', {
        produk: id,
        jumlah: 1
      });

      if (buyNow) {
        navigate('/user/cart');
      } else {
        setMessage('Produk berhasil ditambahkan ke keranjang!');
      }
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        'Gagal menambahkan produk ke keranjang.'
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <div className="detail-loading">Memuat detail produk...</div>;
  }

  if (error || !product) {
    return (
      <div className="detail-error">
        <p>{error || 'Produk tidak ditemukan.'}</p>
        <button onClick={() => navigate('/user/dashboard')}>
          Kembali ke Produk
        </button>
      </div>
    );
  }

  return (
    <main className="product-detail-page">
      <button
        className="detail-back-button"
        onClick={() => navigate('/user/dashboard')}
      >
        <ArrowLeft size={18} />
        Kembali ke Produk
      </button>

      <section className="product-detail-card">
        <div className="detail-image">
          {product.gambar ? (
            <img src={product.gambar} alt={product.namaProduk} />
          ) : (
            <div className="detail-image-placeholder">
              <Package size={90} strokeWidth={1} />
              <span>Gambar belum tersedia</span>
            </div>
          )}
        </div>

        <div className="detail-information">
          <span className="detail-category">
            {product.kategori?.namaKategori || 'Produk ATK'}
          </span>

          <h1>{product.namaProduk}</h1>

          <h2>{formatRupiah(product.harga)}</h2>

          <div className="detail-divider" />

          <h3>Deskripsi Produk</h3>
          <p className="detail-description">
            {product.deskripsi || 'Belum ada deskripsi produk.'}
          </p>

          <div className="detail-stock">
            <span>Ketersediaan Stok</span>
            <strong>
              {stock === null
                ? 'Informasi stok belum tersedia'
                : `${stock} pcs`}
            </strong>
          </div>

          <div className="detail-purchase-buttons">
            <button
              type="button"
              className="detail-add-cart-button"
              onClick={() => handleAddToCart(false)}
              disabled={adding || stock === 0}
            >
              <ShoppingBag size={18} />
              TAMBAH KE KERANJANG
            </button>

            <button
              type="button"
              className="detail-buy-now-button"
              onClick={() => handleAddToCart(true)}
              disabled={adding || stock === 0}
            >
              <Zap size={18} />
              BELI SEKARANG
            </button>
          </div>

          {adding && (
            <p className="detail-cart-message">
              Menambahkan produk...
            </p>
          )}

          {message && (
            <p className="detail-cart-message">
              <CheckCircle size={16} />
              {message}
            </p>
          )}

          <button
            type="button"
            className="detail-view-cart-button"
            onClick={() => navigate('/user/cart')}
          >
            Lihat Keranjang
          </button>
        </div>
      </section>
    </main>
  );
}

export default ProductDetail;
