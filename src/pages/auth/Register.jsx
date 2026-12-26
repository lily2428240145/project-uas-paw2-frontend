
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserRound, Mail, LockKeyhole, Eye, EyeOff } from 'lucide-react';
import { registerUser } from '../../services/api';
import './Auth.css';

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nama: '',
    email: '',
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await registerUser(form);

      alert('Registrasi berhasil! Silakan login menggunakan akun kamu.');
      navigate('/login');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Registrasi gagal. Periksa kembali data kamu.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-decoration">
        <span className="decoration-line"></span>
        <span className="decoration-circle"></span>
      </div>

      <section className="auth-card">
        <div className="auth-brand">
          <div className="brand-symbol">A</div>
          <p>ATKMART</p>
          <span>THE ART OF PRECISION</span>
        </div>

        <div className="auth-heading">
          <span className="eyebrow">JOIN OUR COMMUNITY</span>
          <h1>Create Account</h1>
          <p>Buat akun untuk mulai menggunakan layanan ATKMart.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nama">FULL NAME</label>
            <div className="input-wrapper">
              <UserRound size={18} />
              <input
                id="nama"
                type="text"
                name="nama"
                placeholder="Masukkan nama lengkap"
                value={form.nama}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">EMAIL ADDRESS</label>
            <div className="input-wrapper">
              <Mail size={18} />
              <input
                id="email"
                type="email"
                name="email"
                placeholder="Masukkan email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">PASSWORD</label>
            <div className="input-wrapper">
              <LockKeyhole size={18} />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Minimal 6 karakter"
                value={form.password}
                onChange={handleChange}
                minLength={6}
                maxLength={72}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Tampilkan atau sembunyikan password"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button className="auth-button" type="submit" disabled={loading}>
            {loading ? 'MEMPROSES...' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Sudah memiliki akun?</p>
          <Link to="/login">Sign in here</Link>
        </div>

        <div className="auth-bottom">
          <span>ATKMART</span>
          <span>EST. 2026</span>
        </div>
      </section>
    </main>
  );
}

export default Register;
