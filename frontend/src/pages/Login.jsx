
import { useState } from 'react';
import { loginUser } from '../services/authService';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import '../App.css';

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Update form data when the user types
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };

  // Handle login form submission
 

const handleSubmit = async (e) => {
  e.preventDefault();

  setMessage('');
  setError('');

  try {
    setLoading(true);

    const response = await loginUser({
      email: formData.email.trim(),
      password: formData.password
    });

    // Save login token
    localStorage.setItem('token', response.token);

    // Show success message
    setMessage(response.message);
    window.location.href = '/';

  } catch (error) {
    setError(
      error.response?.data?.message ||
      'Something went wrong. Please try again.'
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <main className="login-page">

      <section className="login-card">

        <div className="login-access-label">
          <span className="access-dot"></span>
          TERMINAL ACCESS
        </div>

        <div className="login-logo">
          <BrandLogo />
        </div>

        <header className="login-header">
          <h1>
            WELCOME
            <br />
            BACK
          </h1>

          <p>
            Access your archive, tracked drops, and operative
            <br className="desktop-break" /> account.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="login-form">

          {/* Email field */}
          <div className="login-field">

            <div className="login-field-label">
              <label htmlFor="email">OPERATIVE EMAIL</label>
              <span>PRIMARY ID</span>
            </div>

            <div className="login-input-wrapper">
              <span className="input-icon">@</span>

              <input
                id="email"
                type="email"
                name="email"
                placeholder="operative@otakuhub.store"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          {/* Password field */}
          <div className="login-field">

            <div className="login-field-label">
              <label htmlFor="password">SECURITY KEY</label>
              <span>ENCRYPTED</span>
            </div>

            <div className="login-input-wrapper">
              <span className="input-icon">♙</span>

              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '◉' : '◎'}
              </button>
            </div>

          </div>

          {/* Remember me and forgot password */}
          <div className="login-options">

            <label className="remember-option">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember Me</span>
            </label>

          <Link to="/forgot-password">Forgot Password?</Link>

          </div>

          {error && <p className="login-error">{error}</p>}
          {message && <p className="login-success">{message}</p>}

          {/* Login button */}
          <button
            type="submit"
            className="login-submit-button"
            disabled={loading}
          >
            {loading ? 'ACCESSING...' : 'LOGIN ⚡'}
          </button>

        </form>

        {/* Divider */}
        <div className="login-divider">
          <span></span>
          <p>OR CONTINUE WITH</p>
          <span></span>
        </div>

        {/* Social buttons */}
        <div className="login-social-buttons">

          <button type="button" className="login-social-button">
            <strong className="google-icon">G</strong>
            GOOGLE
          </button>

          <button type="button" className="login-social-button">
            <strong className="apple-icon">●</strong>
            APPLE
          </button>

        </div>

       {/* Signup link */}
<p className="login-signup-text">
  Don't have an operative account?
  <Link to="/signup"> Sign Up</Link>
</p>

      </section>

    </main>
  );
}

export default Login;
