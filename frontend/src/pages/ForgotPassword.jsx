
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import '../App.css';
import { forgotPassword } from '../services/authService';  

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const navigate = useNavigate();

  
const handleSubmit = async (e) => {
  e.preventDefault();

  setMessage('');
  setError('');

  if (!email.trim()) {
    setError('Please enter your email address.');
    return;
  }

  try {
    setLoading(true);

    const response = await forgotPassword({
      email: email.trim()
    });

    setMessage(response.message);

    setTimeout(() => {
      navigate('/otp-verification', {
        state: {
          email: email.trim(),
          purpose: 'password-reset'
        }
      });
    }, 1000);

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
    <main className="otp-page">
      <section className="otp-card">

        <div className="otp-logo">
          <BrandLogo />
        </div>

        <header className="otp-header">
          <h1>Forgot Password?</h1>
          <p>
            Don't worry! Enter your registered email address.
            We'll send you a verification code to reset your password.
          </p>
        </header>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label htmlFor="forgot-email">
              Email Address
            </label>

            <input
              id="forgot-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {message && (
            <p className="otp-message">{message}</p>
          )}

          {error && (
            <p className="otp-message">{error}</p>
          )}

          <button
            type="submit"
            className="otp-submit-button"
            disabled={loading}
          >
            {loading ? 'Sending...' : 'Send Verification Code →'}
          </button>

        </form>

        <Link to="/login" className="otp-back-link">
          ← Back to Login
        </Link>

        <p className="otp-copyright">
          © 2026 OTAKUHUB
        </p>

      </section>
    </main>
  );
}

export default ForgotPassword;
