
import { useState, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import {
  verifyEmailOTP,
  resendEmailOTP,
  resendResetPasswordOTP,
  verifyResetPasswordOTP
} from '../services/authService';
import '../App.css';

function OtpVerification() {
    
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const inputRefs = useRef([]);

  const location = useLocation();
  const navigate = useNavigate();

  
  // Get the email passed from Signup page
  const email = location.state?.email || '';
  const purpose = location.state?.purpose || 'signup';
const isPasswordReset = purpose === 'password-reset';

  // Handle typing inside OTP boxes
  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;

    const updatedOtp = [...otp];
    updatedOtp[index] = value;

    setOtp(updatedOtp);
    setMessage('');
    setError('');

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle backspace navigation
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Handle pasting a complete OTP
  const handlePaste = (e) => {
    e.preventDefault();

    const pastedValue = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);

    const updatedOtp = ['', '', '', '', '', ''];

    pastedValue.split('').forEach((digit, index) => {
      updatedOtp[index] = digit;
    });

    setOtp(updatedOtp);
    setMessage('');
    setError('');

    const nextIndex = Math.min(pastedValue.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  // Submit OTP to backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');

    const enteredOtp = otp.join('');

    if (!email) {
      setError('Email information is missing. Please sign up again.');
      return;
    }

    if (enteredOtp.length !== 6) {
      setError('Please enter all 6 digits.');
      return;
    }

    try {
      setLoading(true);

     const response = isPasswordReset
  ? await verifyResetPasswordOTP({
      email,
      otp: enteredOtp
    })
  : await verifyEmailOTP({
      email,
      otp: enteredOtp
    });
      setMessage(response.message);


     if (isPasswordReset) {
  sessionStorage.setItem('resetToken', response.resetToken);
  navigate('/reset-password', { replace: true });
} else {
  setTimeout(() => {
    navigate('/login', {
      state: { email }
    });
  }, 1200);
}

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'OTP verification failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

 // Resend OTP to the registered email
const handleResend = async () => {
  setMessage('');
  setError('');

  if (!email) {
    setError('Email information is missing. Please sign up again.');
    return;
  }

  try {
    setResendLoading(true);

    const response = isPasswordReset
  ? await resendResetPasswordOTP({ email })
  : await resendEmailOTP({ email });

    setMessage(response.message);

    // Clear the old OTP inputs
    setOtp(['', '', '', '', '', '']);

    // Focus the first input
    inputRefs.current[0]?.focus();

  } catch (err) {
    setError(
      err.response?.data?.message ||
      'Could not resend OTP. Please try again.'
    );
  } finally {
    setResendLoading(false);
  }
};
  return (
    <main className="otp-page">
      <section className="otp-card">

        <div className="otp-logo">
          <BrandLogo />
        </div>

        <header className="otp-header">
          <h1>Enter Verification Code</h1>

          <p>
            We sent a 6-digit one-time passcode to your registered email
          </p>
        </header>

        <div className="otp-email">
          <span className="otp-email-icon">@</span>
          <span>{email || 'Email not available'}</span>
          <Link to="/signup">Change</Link>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="otp-inputs">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(element) => {
                  inputRefs.current[index] = element;
                }}
                type="text"
                inputMode="numeric"
                maxLength="1"
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                aria-label={`OTP digit ${index + 1}`}
                className={`otp-input ${index === 0 ? 'first-otp-input' : ''}`}
              />
            ))}
          </div>

          <div className="otp-resend-row">
            <span>◷ Didn't receive the code?</span>

           <button
  type="button"
  onClick={handleResend}
  disabled={resendLoading}
>
  {resendLoading ? 'Sending...' : 'Resend Code'}
</button>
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
            {loading ? 'Verifying...' : 'Verify & Proceed →'}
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

export default OtpVerification;
