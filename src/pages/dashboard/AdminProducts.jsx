
import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  X,
  Save,
  Image as ImageIcon,
} from 'lucide-react';

import {
  getProducts,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../services/api';

import './AdminProducts.css';

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

const initialForm = {
  namaProduk: '',
  deskripsi: '',
  harga: '',
  kategori: '',
  gambar: '',
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const [productResponse, categoryResponse] = await Promise.all([
        getProducts({ limit: 100 }),
        getCategories(),
      ]);

      setProducts(productResponse.data || []);
      setCategories(
        Array.isArray(categoryResponse)
          ? categoryResponse
          : categoryResponse.data || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Gagal mengambil data produk.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setShowForm(true);
    setError('');
  };

  const openEditForm = (product) => {
    setEditingId(product._id);

    setForm({
      namaProduk: product.namaProduk || '',
      deskripsi: product.deskripsi || '',
      harga: product.harga ?? '',
      kategori: product.kategori?._id || product.kategori || '',
      gambar: product.gambar || '',
    });

    setShowForm(true);
    setError('');
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.namaProduk.trim() ||
      !form.harga ||
      Number(form.harga) < 1 ||
      !form.kategori
    ) {
      setError('Nama, harga, dan kategori produk wajib diisi.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const payload = {
        namaProduk: form.namaProduk.trim(),
        deskripsi: form.deskripsi.trim(),
        harga: Number(form.harga),
        kategori: form.kategori,
        gambar: form.gambar.trim(),
      };

      if (editingId) {
        await updateProduct(editingId, payload);
        alert('Produk berhasil diperbarui.');
      } else {
        await createProduct(payload);
        alert('Produk berhasil ditambahkan.');
      }

      closeForm();
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Gagal menyimpan produk.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus produk "${product.namaProduk}"?`
    );

    if (!confirmed) return;

    try {
      setError('');
      await deleteProduct(product._id);
      alert('Produk berhasil dihapus.');
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Gagal menghapus produk.'
      );
    }
  };

  const filteredProducts = products.filter((product) =>
    product.namaProduk?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-products">
      <div className="products-heading">
        <div>
          <span className="products-eyebrow">INVENTORY MANAGEMENT</span>
          <h1>Manajemen Produk</h1>
          <p>Kelola seluruh produk ATKMart.</p>
        </div>

        <button className="product-add-btn" onClick={openAddForm}>
          <Plus size={18} />
          Tambah Produk
        </button>
      </div>

      <div className="products-toolbar">
        <div className="products-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Cari nama produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="products-total">
          <Package size={18} />
          {filteredProducts.length} Produk
        </div>
      </div>

      {error && (
        <div className="products-error">
          {error}
        </div>
      )}

      {showForm && (
        <div className="product-form-card">
          <div className="product-form-heading">
            <h2>{editingId ? 'Edit Produk' : 'Tambah Produk Baru'}</h2>
            <button type="button" onClick={closeForm}>
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="product-form-grid">
              <div className="product-field">
                <label>Nama Produk *</label>
                <input
                  type="text"
                  name="namaProduk"
                  value={form.namaProduk}
                  onChange={handleChange}
                  placeholder="Masukkan nama produk"
                  required
                />
              </div>

              <div className="product-field">
                <label>Harga Produk *</label>
                <input
                  type="number"
                  name="harga"
                  value={form.harga}
                  onChange={handleChange}
                  placeholder="Contoh: 15000"
                  min="1"
                  required
                />
              </div>

              <div className="product-field">
                <label>Kategori *</label>
                <select
                  name="kategori"
                  value={form.kategori}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih kategori</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.namaKategori}
                    </option>
                  ))}
                </select>
              </div>

              <div className="product-field">
                <label>URL Gambar</label>
                <input
                  type="text"
                  name="gambar"
                  value={form.gambar}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </div>

              <div className="product-field product-field-full">
                <label>Deskripsi</label>
                <textarea
                  name="deskripsi"
                  value={form.deskripsi}
                  onChange={handleChange}
                  placeholder="Masukkan deskripsi produk"
                  rows="3"
                />
              </div>
            </div>

            <div className="product-form-actions">
              <button
                type="button"
                className="product-cancel-btn"
                onClick={closeForm}
                disabled={saving}
              >
                Batal
              </button>

              <button
                type="submit"
                className="product-save-btn"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? 'Menyimpan...' : 'Simpan Produk'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="products-table-card">
        <div className="products-table-heading">
          <div>
            <h2>Daftar Produk</h2>
            <p>Data produk yang tersimpan di database.</p>
          </div>
        </div>

        {loading ? (
          <div className="products-message">Memuat data produk...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="products-message">
            <Package size={32} />
            <p>Produk tidak ditemukan.</p>
          </div>
        ) : (
          <div className="products-table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Kategori</th>
                  <th>Harga</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="product-info">
                        {product.gambar ? (
                          <img
                            src={product.gambar}
                            alt={product.namaProduk}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="product-image-placeholder">
                            <ImageIcon size={20} />
                          </div>
                        )}

                        <div>
                          <strong>{product.namaProduk}</strong>
                          <span>
                            {product.deskripsi || 'Tidak ada deskripsi'}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      {product.kategori?.namaKategori || '-'}
                    </td>

                    <td className="product-price">
                      {formatRupiah(product.harga)}
                    </td>

                    <td>
                      <div className="product-actions">
                        <button
                          className="product-edit-btn"
                          title="Edit produk"
                          onClick={() => openEditForm(product)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="product-delete-btn"
                          title="Hapus produk"
                          onClick={() => handleDelete(product)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminProducts;
