import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

// Register a new user
const registerUser = async (userData) => {
  const response = await axios.post(`${API_URL}/signup`, userData);
  return response.data;
};

// Verify email using OTP
const verifyEmailOTP = async (otpData) => {
  const response = await axios.post(
    `${API_URL}/verify-email-otp`,
    otpData
  );

  return response.data;
};

// Resend email OTP
const resendEmailOTP = async (emailData) => {
  const response = await axios.post(
    `${API_URL}/resend-email-otp`,
    emailData
  );

  return response.data;
};

const resendResetPasswordOTP = async (emailData) => {
  const response = await axios.post(
    `${API_URL}/resend-reset-password-otp`,
    emailData
  );

  return response.data;
};
// Login an existing user
const loginUser = async (userData) => {
  const response = await axios.post(`${API_URL}/login`, userData);
  return response.data;
};

// Send password reset OTP
const forgotPassword = async (emailData) => {
  const response = await axios.post(
    `${API_URL}/forgot-password`,
    emailData
  );

  return response.data;
};

// Verify password reset OTP
const verifyResetPasswordOTP = async (otpData) => {
  const response = await axios.post(
    `${API_URL}/verify-reset-password-otp`,
    otpData
  );

  return response.data;
};

// Reset password
const resetPassword = async (passwordData) => {
  const response = await axios.post(
    `${API_URL}/reset-password`,
    passwordData
  );

  return response.data;
};

export {
  registerUser,
  verifyEmailOTP,
  resendEmailOTP,
  resendResetPasswordOTP,
  loginUser,
  forgotPassword,
  verifyResetPasswordOTP,
  resetPassword
};