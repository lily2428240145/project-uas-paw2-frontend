
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LockKeyhole, Mail, Eye, EyeOff } from 'lucide-react';
import { loginUser } from '../../services/api';
import './Auth.css';

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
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
      const result = await loginUser(form);

      const user = result.data;

      if (!result.token || !user || !['admin', 'user'].includes(user.role)) {
        throw new Error('Data akun tidak valid.');
      }

      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(user));

      // Mengarahkan pengguna berdasarkan role akun
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/user/dashboard', { replace: true });
      }
    } catch (err) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      setError(
        err.response?.data?.message ||
        err.message ||
        'Login gagal. Periksa koneksi server dan data akun.'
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
          <span className="eyebrow">WELCOME BACK</span>
          <h1>Sign In</h1>
          <p>Masuk untuk melanjutkan ke akun ATKMart kamu.</p>
        </div>

        <form onSubmit={handleSubmit}>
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
                placeholder="Masukkan password"
                value={form.password}
                onChange={handleChange}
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
            {loading ? 'MEMPROSES...' : 'SIGN IN'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Belum memiliki akun?</p>
          <Link to="/register">Create an account</Link>
        </div>

        <div className="auth-bottom">
          <span>ATKMART</span>
          <span>EST. 2026</span>
        </div>
      </section>
    </main>
  );
}

export default Login;