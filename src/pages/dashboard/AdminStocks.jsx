
import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Package,
  X,
  Save,
  Boxes,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

import {
  getProducts,
  getStocks,
  createStock,
  updateStock,
} from '../../services/api';

import './AdminStocks.css';

function AdminStocks() {
  const [stocks, setStocks] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [form, setForm] = useState({
    produk: '',
    jumlahStok: '',
  });

  const formatRupiah = (value) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(value || 0);

  const getErrorMessage = (err) =>
    err.response?.data?.message ||
    err.message ||
    'Terjadi kesalahan. Silakan coba lagi.';

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const [stockResponse, productResponse] = await Promise.all([
        getStocks(),
        getProducts({ limit: 100 }),
      ]);

      setStocks(Array.isArray(stockResponse) ? stockResponse : []);

      setProducts(
        Array.isArray(productResponse)
          ? productResponse
          : productResponse?.data || []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openForm = () => {
    setForm({
      produk: '',
      jumlahStok: '',
    });

    setProductSearch('');
    setShowSuggestions(false);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);

    setForm({
      produk: '',
      jumlahStok: '',
    });

    setProductSearch('');
    setShowSuggestions(false);
  };

  const selectProduct = (product) => {
    setForm({
      ...form,
      produk: product._id,
    });

    setProductSearch(product.namaProduk);
    setShowSuggestions(false);
  };

  const filteredProducts = products.filter((product) =>
    product.namaProduk
      ?.toLowerCase()
      .includes(productSearch.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    const jumlahTambahan = Number(form.jumlahStok);

    if (!form.produk) {
      alert('Silakan cari dan pilih produk terlebih dahulu.');
      return;
    }

    if (
      form.jumlahStok === '' ||
      !Number.isInteger(jumlahTambahan) ||
      jumlahTambahan <= 0
    ) {
      alert('Jumlah stok tambahan harus berupa bilangan bulat lebih dari 0.');
      return;
    }

    try {
      setSaving(true);

      const existingStock = stocks.find(
        (stock) =>
          (stock.produk?._id || stock.produk) === form.produk
      );

      if (existingStock) {
        const jumlahSekarang = Number(existingStock.jumlahStok || 0);

        await updateStock(form.produk, {
          jumlahStok: jumlahSekarang + jumlahTambahan,
        });
      } else {
        await createStock({
          produk: form.produk,
          jumlahStok: jumlahTambahan,
        });
      }

      alert('Stok berhasil ditambahkan!');

      closeForm();
      await loadData();
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const filteredStocks = stocks.filter((stock) => {
    const productName = stock.produk?.namaProduk || '';

    return productName
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  const totalStock = stocks.reduce(
    (total, stock) => total + Number(stock.jumlahStok || 0),
    0
  );

  const lowStock = stocks.filter(
    (stock) => stock.jumlahStok <= 10
  ).length;

  const getStockStatus = (jumlah) => {
    if (jumlah === 0) {
      return {
        label: 'Habis',
        className: 'stock-status empty',
      };
    }

    if (jumlah <= 10) {
      return {
        label: 'Stok Menipis',
        className: 'stock-status low',
      };
    }

    return {
      label: 'Tersedia',
      className: 'stock-status available',
    };
  };

  return (
    <div className="admin-stocks">
      <div className="stock-page-header">
        <div>
          <span className="stock-eyebrow">
            INVENTORY MANAGEMENT
          </span>

          <h2>Manajemen Stok</h2>

          <p>
            Pantau dan kelola ketersediaan stok produk ATKMart.
          </p>
        </div>

        <div className="stock-header-actions">
          <button
            className="stock-refresh-btn"
            onClick={loadData}
            type="button"
            title="Muat ulang"
          >
            <RefreshCw size={17} />
          </button>

          <button
            className="stock-add-btn"
            onClick={openForm}
            type="button"
          >
            <Plus size={18} />
            Tambah Stok
          </button>
        </div>
      </div>

      <div className="stock-summary">
        <div className="stock-summary-card">
          <div className="stock-summary-icon">
            <Boxes size={23} />
          </div>

          <div>
            <span>Total Jenis Produk</span>
            <h3>{stocks.length}</h3>
          </div>
        </div>

        <div className="stock-summary-card">
          <div className="stock-summary-icon">
            <Package size={23} />
          </div>

          <div>
            <span>Total Seluruh Stok</span>
            <h3>{totalStock.toLocaleString('id-ID')}</h3>
          </div>
        </div>

        <div className="stock-summary-card">
          <div className="stock-summary-icon warning">
            <AlertTriangle size={23} />
          </div>

          <div>
            <span>Stok Menipis / Habis</span>
            <h3>{lowStock}</h3>
          </div>
        </div>
      </div>

      <div className="stock-content">
        <div className="stock-toolbar">
          <div>
            <h3>Daftar Stok Produk</h3>
            <p>Informasi jumlah stok setiap produk.</p>
          </div>

          <div className="stock-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Cari nama produk..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="stock-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="stock-empty">
            Memuat data stok...
          </div>
        ) : filteredStocks.length === 0 ? (
          <div className="stock-empty">
            <Package size={42} />

            <h3>
              {search
                ? 'Produk tidak ditemukan'
                : 'Belum ada data stok'}
            </h3>

            <p>
              {search
                ? 'Coba gunakan kata kunci lain.'
                : 'Tambahkan stok produk untuk mulai mengelola persediaan.'}
            </p>
          </div>
        ) : (
          <div className="stock-table-wrapper">
            <table className="stock-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Produk</th>
                  <th>Harga</th>
                  <th>Jumlah Stok</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredStocks.map((stock, index) => {
                  const product = stock.produk || {};

                  const status = getStockStatus(
                    Number(stock.jumlahStok || 0)
                  );

                  return (
                    <tr key={stock._id}>
                      <td>{index + 1}</td>

                      <td>
                        <div className="stock-product-info">
                          {product.gambar ? (
                            <img
                              src={product.gambar}
                              alt={product.namaProduk || 'Produk'}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="stock-product-placeholder">
                              <Package size={20} />
                            </div>
                          )}

                          <div>
                            <strong>
                              {product.namaProduk || 'Produk tidak tersedia'}
                            </strong>

                            <span>
                              {product.kategori?.namaKategori || 'Produk ATK'}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>{formatRupiah(product.harga)}</td>

                      <td>
                        <strong className="stock-quantity">
                          {Number(stock.jumlahStok || 0).toLocaleString('id-ID')}
                        </strong>
                      </td>

                      <td>
                        <span className={status.className}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="stock-modal-overlay">
          <div className="stock-modal">
            <div className="stock-modal-header">
              <div>
                <span>INVENTORY FORM</span>
                <h3>Tambah Stok Produk</h3>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="stock-close-btn"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="stock-form-group stock-product-search-group">
                <label>Cari Produk</label>

                <div className="stock-product-search-input">
                  <Search size={18} />

                  <input
                    type="text"
                    placeholder="Ketik nama produk..."
                    value={productSearch}
                    onChange={(e) => {
                      setProductSearch(e.target.value);
                      setForm({
                        ...form,
                        produk: '',
                      });
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    autoComplete="off"
                  />

                  {productSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setProductSearch('');
                        setForm({
                          ...form,
                          produk: '',
                        });
                        setShowSuggestions(true);
                      }}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                {showSuggestions && productSearch.trim() && (
                  <div className="stock-product-suggestions">
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((product) => (
                        <button
                          type="button"
                          key={product._id}
                          onClick={() => selectProduct(product)}
                        >
                          <Package size={17} />
                          <span>{product.namaProduk}</span>
                        </button>
                      ))
                    ) : (
                      <p>Produk tidak ditemukan.</p>
                    )}
                  </div>
                )}

                {form.produk && (
                  <small className="stock-selected-product">
                    Produk dipilih: {productSearch}
                  </small>
                )}
              </div>

              <div className="stock-form-group">
                <label>Jumlah Stok Tambahan</label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Masukkan jumlah stok tambahan"
                  value={form.jumlahStok}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      jumlahStok: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="stock-form-actions">
                <button
                  type="button"
                  className="stock-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="stock-save-btn"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving ? 'Menyimpan...' : 'Simpan Stok'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminStocks;
