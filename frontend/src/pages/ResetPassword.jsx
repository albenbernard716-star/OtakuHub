
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import validatePassword from '../utils/passwordValidator';
import { resetPassword } from '../services/authService';


function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const navigate = useNavigate();

 const {
  hasMinimumLength,
  hasUppercase,
  hasLowercase,
  hasNumber,
  hasSpecialCharacter,
  hasNoSpaces
} = validatePassword(password);
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');

    if (!password || !confirmPassword) {
      setError('Please fill in both password fields.');
      return;
    }

   if (
  !hasMinimumLength ||
  !hasUppercase ||
  !hasLowercase ||
  !hasNumber ||
  !hasSpecialCharacter ||
  !hasNoSpaces
) {
  setError('Password must contain at least 8 characters, uppercase, lowercase, a number and a special character. Spaces are not allowed.');
  return;
}

    const resetToken = sessionStorage.getItem('resetToken');

    if (!resetToken) {
      setError('Your password reset session has expired. Please try again.');
      return;
    }

    try {
      setLoading(true);

      const response = await resetPassword({
        resetToken,
        password
      });

      setMessage(response.message);

      sessionStorage.removeItem('resetToken');

      setTimeout(() => {
        navigate('/login');
      }, 1500);

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to reset password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-password-page">
      <div className="reset-password-card">

        <div className="reset-brand">OTAKUHUB</div>

        <div className="reset-icon">↻</div>

        <h1>SET NEW PASSWORD</h1>

        <p className="reset-description">
          Your identity has been verified. Create a new
          password for your OTAKUHUB account.
        </p>

        <form onSubmit={handleSubmit}>

          <label>NEW PASSWORD</label>

          <div className="reset-input-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

        <div className="password-requirements">
  <p className={hasMinimumLength ? 'valid' : ''}>
    {hasMinimumLength ? '✓' : '○'} At least 8 characters
  </p>

  <p className={hasUppercase ? 'valid' : ''}>
    {hasUppercase ? '✓' : '○'} One uppercase letter
  </p>

  <p className={hasLowercase ? 'valid' : ''}>
    {hasLowercase ? '✓' : '○'} One lowercase letter
  </p>

  <p className={hasNumber ? 'valid' : ''}>
    {hasNumber ? '✓' : '○'} One number
  </p>

  <p className={hasSpecialCharacter ? 'valid' : ''}>
    {hasSpecialCharacter ? '✓' : '○'} One special character
  </p>

  <p className={hasNoSpaces ? 'valid' : ''}>
    {hasNoSpaces ? '✓' : '○'} No spaces
  </p>
</div>

          <label>CONFIRM NEW PASSWORD</label>

          <div className="reset-input-wrapper">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            >
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {error && (
            <p className="reset-error">{error}</p>
          )}

          {message && (
            <p className="reset-success">{message}</p>
          )}

          <button
            type="submit"
            className="reset-submit-button"
            disabled={loading}
          >
            {loading ? 'UPDATING...' : 'UPDATE PASSWORD →'}
          </button>

        </form>

        <Link to="/login" className="reset-login-link">
          ← Back to Login
        </Link>

        <p className="reset-footer">
          © 2026 OTAKUHUB. All rights reserved.
        </p>

      </div>
    </div>
  );
}

export default ResetPassword;
