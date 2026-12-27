
import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Tags,
  X,
  Save,
} from 'lucide-react';

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../services/api';

import './AdminCategories.css';

const initialForm = {
  namaKategori: '',
  deskripsi: '',
};

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getCategories();

      setCategories(
        Array.isArray(response) ? response : response.data || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Gagal mengambil data kategori.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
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
    setError('');
    setShowForm(true);
  };

  const openEditForm = (category) => {
    setEditingId(category._id);
    setForm({
      namaKategori: category.namaKategori || '',
      deskripsi: category.deskripsi || '',
    });
    setError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.namaKategori.trim()) {
      setError('Nama kategori wajib diisi.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const payload = {
        namaKategori: form.namaKategori.trim(),
        deskripsi: form.deskripsi.trim(),
      };

      if (editingId) {
        await updateCategory(editingId, payload);
        alert('Kategori berhasil diperbarui.');
      } else {
        await createCategory(payload);
        alert('Kategori berhasil ditambahkan.');
      }

      closeForm();
      await loadCategories();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Gagal menyimpan kategori.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus kategori "${category.namaKategori}"?`
    );

    if (!confirmed) return;

    try {
      setError('');
      await deleteCategory(category._id);
      alert('Kategori berhasil dihapus.');
      await loadCategories();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Gagal menghapus kategori.'
      );
    }
  };

  const filteredCategories = categories.filter((category) =>
    category.namaKategori?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-categories">
      <div className="categories-heading">
        <div>
          <span className="categories-eyebrow">CATEGORY MANAGEMENT</span>
          <h1>Manajemen Kategori</h1>
          <p>Kelola kategori untuk mengelompokkan produk ATKMart.</p>
        </div>

        <button className="category-add-btn" onClick={openAddForm}>
          <Plus size={18} />
          Tambah Kategori
        </button>
      </div>

      <div className="categories-toolbar">
        <div className="categories-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Cari nama kategori..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="categories-total">
          <Tags size={18} />
          {filteredCategories.length} Kategori
        </div>
      </div>

      {error && (
        <div className="categories-error">
          {error}
        </div>
      )}

      {showForm && (
        <div className="category-form-card">
          <div className="category-form-heading">
            <h2>{editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}</h2>

            <button type="button" onClick={closeForm}>
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="category-field">
              <label>Nama Kategori *</label>
              <input
                type="text"
                name="namaKategori"
                value={form.namaKategori}
                onChange={handleChange}
                placeholder="Masukkan nama kategori"
                required
              />
            </div>

            <div className="category-field">
              <label>Deskripsi</label>
              <textarea
                name="deskripsi"
                value={form.deskripsi}
                onChange={handleChange}
                placeholder="Masukkan deskripsi kategori"
                rows="3"
              />
            </div>

            <div className="category-form-actions">
              <button
                type="button"
                className="category-cancel-btn"
                onClick={closeForm}
                disabled={saving}
              >
                Batal
              </button>

              <button
                type="submit"
                className="category-save-btn"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? 'Menyimpan...' : 'Simpan Kategori'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="categories-table-card">
        <div className="categories-table-heading">
          <div>
            <h2>Daftar Kategori</h2>
            <p>Seluruh kategori yang tersimpan di database.</p>
          </div>
        </div>

        {loading ? (
          <div className="categories-message">
            Memuat data kategori...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="categories-message">
            <Tags size={32} />
            <p>Kategori tidak ditemukan.</p>
          </div>
        ) : (
          <div className="categories-table-wrapper">
            <table className="categories-table">
              <thead>
                <tr>
                  <th>Nama Kategori</th>
                  <th>Deskripsi</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category._id}>
                    <td>
                      <div className="category-name">
                        <div className="category-icon">
                          <Tags size={18} />
                        </div>
                        <strong>{category.namaKategori}</strong>
                      </div>
                    </td>

                    <td>
                      {category.deskripsi || 'Tidak ada deskripsi'}
                    </td>

                    <td>
                      <div className="category-actions">
                        <button
                          className="category-edit-btn"
                          title="Edit kategori"
                          onClick={() => openEditForm(category)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="category-delete-btn"
                          title="Hapus kategori"
                          onClick={() => handleDelete(category)}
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

export default AdminCategories;
