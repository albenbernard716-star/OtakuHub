
import { useState } from 'react';
import BrandLogo from '../components/BrandLogo';
import { Link, useNavigate } from 'react-router-dom';
import validatePassword from '../utils/passwordValidator';
import { registerUser } from '../services/authService';
import '../App.css';

function Signup() {
  const [formData, setFormData] = useState({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: ''
});
  const navigate = useNavigate();

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');

    if (!acceptedTerms) {
      setError('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }
// Check password requirements
if (
  !passwordChecks.hasMinimumLength ||
  !passwordChecks.hasUppercase ||
  !passwordChecks.hasLowercase ||
  !passwordChecks.hasNumber ||
  !passwordChecks.hasSpecialCharacter ||
  !passwordChecks.hasNoSpaces
) {
  setError(
    'Password must contain at least 8 characters, uppercase, lowercase, a number and a special character. Spaces are not allowed.'
  );
  return;
}

// Check whether passwords match
if (formData.password !== formData.confirmPassword) {
  setError('Passwords do not match.');
  return;
}
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError('Please enter your first name and last name.');
      return;
    }

    try {
      setLoading(true);

      const userData = {
        name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
        email: formData.email.trim(),
        password: formData.password
      };

      const response = await registerUser(userData);

navigate('/otp-verification', {
  state: {
    email: response.email,
    purpose: 'signup'
  }
});
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="signup-v2-page">
      <div className="signup-v2-card">

        {/* LEFT SIDE - BRAND AND ARTWORK */}
        <section className="signup-v2-art">
          <div className="brand-logo">
  <BrandLogo />
</div>

          <div className="neon-artwork">
            <div className="neon-shape shape-one"></div>
            <div className="neon-shape shape-two"></div>
            <div className="neon-shape shape-three"></div>
            <div className="neon-shape shape-four"></div>

            <div className="neon-line line-one"></div>
            <div className="neon-line line-two"></div>
            <div className="neon-line line-three"></div>

            <span className="neon-dot dot-one"></span>
            <span className="neon-dot dot-two"></span>
            <span className="neon-dot dot-three"></span>
            <span className="neon-dot dot-four"></span>
            <span className="neon-dot dot-five"></span>
          </div>
        </section>

        {/* RIGHT SIDE - SIGNUP FORM */}
        <section className="signup-v2-form-section">
          <div className="signup-v2-content">

            <header className="signup-v2-header">
  <h1>Create an Account</h1>
  <p>
    Already have an account?
    <Link to="/login"> Log in</Link>
  </p>
</header>

            <form onSubmit={handleSubmit} className="signup-v2-form">

              <div className="signup-v2-name-row">
                <div className="signup-v2-field">
                  <label htmlFor="firstName">First Name <span>*</span></label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    placeholder="Ken"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="signup-v2-field">
                  <label htmlFor="lastName">Last Name <span>*</span></label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    placeholder="Kaneki"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="signup-v2-field">
                <label htmlFor="email">Email <span>*</span></label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="otaku@cyberstreetwear.io"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="signup-v2-field">
                <label htmlFor="password">Create Password <span>*</span></label>

                <div className="signup-v2-password">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>

                <small>
                  Must be at least 8 characters with 1 number and symbol.
                </small>
              </div>

              <div className="signup-v2-field">
  <label htmlFor="confirmPassword">
    Confirm Password <span>*</span>
  </label>

  <input
    id="confirmPassword"
    name="confirmPassword"
    type="password"
    placeholder="Re-enter your password"
    value={formData.confirmPassword}
    onChange={handleChange}
    required
  />
</div>

              <label className="signup-v2-terms">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                />
                <span>
                  I agree to the <a href="#">Terms of Service</a> &amp;{' '}
                  <a href="#">Privacy Policy</a>.
                </span>
              </label>

              {error && <p className="signup-v2-error">{error}</p>}
              {message && <p className="signup-v2-success">{message}</p>}

              <button
                type="submit"
                className="signup-v2-submit"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>

            </form>

            <div className="signup-v2-divider">
              <span></span>
              <p>OR</p>
              <span></span>
            </div>

            <div className="signup-v2-socials">
              <button type="button">
                <span className="google-symbol">G</span>
                Sign Up with Google
              </button>

              <button type="button">
                <span className="apple-symbol">●</span>
                Sign Up with Apple
              </button>
            </div>

            <div className="signup-v2-security">
              <span>♧</span> End-to-End Encryption
            </div>

          </div>
        </section>

      </div>
    </main>
  );
}

export default Signup;
