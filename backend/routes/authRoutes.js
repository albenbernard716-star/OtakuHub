const express = require('express');
const router = express.Router();

const {
  signup,
  forgotPassword,
  verifyResetPasswordOTP,
  resetPassword,
  verifyEmailOTP,
  resendEmailOTP,
  resendResetPasswordOTP,
  login
} = require('../controllers/authController');

// Signup
router.post('/signup', signup);

// Verify email OTP
router.post('/verify-email-otp', verifyEmailOTP);

// Resend email OTP
router.post('/resend-email-otp', resendEmailOTP);

//Resend reset password otp
router.post('/resend-reset-password-otp', resendResetPasswordOTP);

// Login
router.post('/login', login);

// Forgot Password - Send OTP
router.post('/forgot-password', forgotPassword);

// Verify Password Reset OTP
router.post('/verify-reset-password-otp', verifyResetPasswordOTP);

// Reset Password
router.post('/reset-password', resetPassword);

module.exports = router;