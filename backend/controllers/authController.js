
const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

// Generate a secure 6-digit OTP
const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Hash OTP before saving it in MongoDB
const hashOTP = (otp) => {
  return crypto.createHash('sha256').update(otp).digest('hex');
};


// USER SIGNUP
const signup = async (req, res) => {
  let newUser;

  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please fill all required fields'
      });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName || !normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: 'Name and email cannot be empty'
      });
    }

// Validate password
const hasMinimumLength = password.length >= 8;
const hasUppercase = /[A-Z]/.test(password);
const hasLowercase = /[a-z]/.test(password);
const hasNumber = /[0-9]/.test(password);
const hasSpecialCharacter = /[^A-Za-z0-9\s]/.test(password);
const hasNoSpaces = !/\s/.test(password);

if (
  !hasMinimumLength ||
  !hasUppercase ||
  !hasLowercase ||
  !hasNumber ||
  !hasSpecialCharacter ||
  !hasNoSpaces
) {
  return res.status(400).json({
    success: false,
    message: 'Password must contain at least 8 characters, uppercase, lowercase, a number and a special character. Spaces are not allowed.'
  });
}
    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate OTP and hash
    const otp = generateOTP();
    const otpHash = hashOTP(otp);

    // Development only: show OTP in backend console
if (process.env.NODE_ENV !== 'production') {
  console.log('Signup OTP:', otp);
}

    // Create unverified account
    newUser = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      isEmailVerified: false,
      otp: otpHash,
      otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
      otpAttempts: 0
    });

    // Send verification email
    await sendEmail(
      normalizedEmail,
      'Verify Your OtakuHub Account',
      `Your OtakuHub verification code is ${otp}. It expires in 5 minutes.`,
      `
        <h2>Welcome to OtakuHub!</h2>
        <p>Use this verification code to verify your email.</p>
        <h1>${otp}</h1>
        <p>This code expires in 5 minutes.</p>
        <p>If you did not create this account, ignore this email.</p>
      `
    );

    return res.status(201).json({
      success: true,
      message: 'Verification code sent to your email',
      email: normalizedEmail
    });

  } catch (error) {
    // Delete pending account if email sending fails
    if (newUser) {
      await User.findByIdAndDelete(newUser._id);
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered'
      });
    }

    console.error('Signup Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Could not send verification email. Please try again.'
    });
  }
};

// FORGOT PASSWORD - SEND RESET OTP
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please enter your email address'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email'
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before resetting your password'
      });
    }

    // Generate and hash a new 6-digit OTP
    const otp = generateOTP();
    const otpHash = hashOTP(otp);

    // Development only: show OTP in backend console
    if (process.env.NODE_ENV !== 'production') {
      console.log('Password Reset OTP:', otp);
    }

    // Save reset OTP details
    user.resetPasswordOTP = otpHash;
    user.resetPasswordOTPExpiresAt = new Date(
      Date.now() + 5 * 60 * 1000
    );
    user.resetPasswordOTPAttempts = 0;

    await user.save();

    // Send OTP through email
    await sendEmail(
      normalizedEmail,
      'Reset Your OtakuHub Password',
      `Your password reset code is ${otp}. It expires in 5 minutes.`,
      `
        <h2>OtakuHub Password Reset</h2>
        <p>Use this code to reset your password:</p>
        <h1>${otp}</h1>
        <p>This code expires in 5 minutes.</p>
        <p>If you did not request a password reset, ignore this email.</p>
      `
    );

    return res.status(200).json({
      success: true,
      message: 'Password reset OTP sent to your email'
    });

  } catch (error) {
    console.error('Forgot Password Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Could not send password reset OTP. Please try again.'
    });
  }
};

// VERIFY PASSWORD RESET OTP
const verifyResetPasswordOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (
      !email ||
      typeof email !== 'string' ||
      !otp ||
      typeof otp !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    if (
      !user.resetPasswordOTP ||
      !user.resetPasswordOTPExpiresAt
    ) {
      return res.status(400).json({
        success: false,
        message: 'No active password reset OTP. Please request a new one.'
      });
    }

    // Check OTP expiry
    if (user.resetPasswordOTPExpiresAt.getTime() < Date.now()) {
      user.resetPasswordOTP = null;
      user.resetPasswordOTPExpiresAt = null;
      user.resetPasswordOTPAttempts = 0;

      await user.save();

      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.'
      });
    }

    // Limit incorrect attempts
    if (user.resetPasswordOTPAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Too many incorrect attempts. Please request a new OTP.'
      });
    }

    // Compare submitted OTP with stored hash
    const submittedHash = hashOTP(otp.trim());

    const isOTPValid = crypto.timingSafeEqual(
      Buffer.from(user.resetPasswordOTP, 'hex'),
      Buffer.from(submittedHash, 'hex')
    );

    if (!isOTPValid) {
      user.resetPasswordOTPAttempts += 1;
      await user.save();

      return res.status(400).json({
        success: false,
        message: 'Incorrect OTP'
      });
    }

    // Generate a short-lived password-reset token
    const resetToken = jwt.sign(
      {
        id: user._id,
        purpose: 'password-reset'
      },
      process.env.JWT_SECRET,
      { expiresIn: '10m' }
    );

    // Hash the reset token
    const resetTokenHash = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Clear OTP and save reset token hash
    user.resetPasswordOTP = null;
    user.resetPasswordOTPExpiresAt = null;
    user.resetPasswordOTPAttempts = 0;
    user.resetPasswordTokenHash = resetTokenHash;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      resetToken
    });

  } catch (error) {
    console.error('Reset OTP Verification Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};



// VERIFY EMAIL OTP
const verifyEmailOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
console.log('OTP Request Body:', req.body);
console.log('Email:', email);
console.log('OTP:', otp);
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified'
      });
    }

    if (!user.otp || !user.otpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: 'No active OTP found. Please request a new one.'
      });
    }

    if (user.otpExpiresAt.getTime() < Date.now()) {
      user.otp = null;
      user.otpExpiresAt = null;
      user.otpAttempts = 0;
      await user.save();

      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.'
      });
    }

    if (user.otpAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Too many incorrect attempts. Please request a new OTP.'
      });
    }

    const submittedHash = hashOTP(otp.trim());

    const isOTPValid = crypto.timingSafeEqual(
      Buffer.from(user.otp, 'hex'),
      Buffer.from(submittedHash, 'hex')
    );

    if (!isOTPValid) {
      user.otpAttempts += 1;
      await user.save();

      return res.status(400).json({
        success: false,
        message: 'Incorrect OTP'
      });
    }



    // Verify account and clear OTP
    user.isEmailVerified = true;
    user.otp = null;
    user.otpExpiresAt = null;
    user.otpAttempts = 0;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully. You can now log in.'
    });

  } catch (error) {
    console.error('OTP Verification Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};


// RESEND EMAIL OTP
const resendEmailOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified'
      });
    }

    const otp = generateOTP();
    const otpHash = hashOTP(otp);

    if (process.env.NODE_ENV !== 'production') {
      console.log('Resend OTP:', otp);
    }

    user.otp = otpHash;
    user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    user.otpAttempts = 0;

    await user.save();

    await sendEmail(
      normalizedEmail,
      'Your New OtakuHub Verification Code',
      `Your new verification code is ${otp}. It expires in 5 minutes.`,
      `
        <h2>OtakuHub Email Verification</h2>
        <p>Your new verification code is:</p>
        <h1>${otp}</h1>
        <p>This code expires in 5 minutes.</p>
      `
    );

    return res.status(200).json({
      success: true,
      message: 'A new verification code has been sent to your email'
    });

  } catch (error) {
    console.error('Resend OTP Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Could not resend OTP. Please try again.'
    });
  }
};


// RESEND PASSWORD RESET OTP
const resendResetPasswordOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail
    });

    if (!user || !user.isEmailVerified) {
      return res.status(404).json({
        success: false,
        message: 'Verified account not found'
      });
    }

    // Generate a new password reset OTP
    const otp = generateOTP();
    const otpHash = hashOTP(otp);

    // Development only
    if (process.env.NODE_ENV !== 'production') {
      console.log('Password Reset OTP:', otp);
    }

    // Save OTP in password reset fields
    user.resetPasswordOTP = otpHash;
    user.resetPasswordOTPExpiresAt =
      new Date(Date.now() + 5 * 60 * 1000);
    user.resetPasswordOTPAttempts = 0;

    await user.save();

    // Send the new OTP
    await sendEmail(
      normalizedEmail,
      'Your New OtakuHub Password Reset Code',
      `Your new password reset code is ${otp}. It expires in 5 minutes.`,
      `
        <h2>OtakuHub Password Reset</h2>
        <p>Your new verification code is:</p>
        <h1>${otp}</h1>
        <p>This code expires in 5 minutes.</p>
      `
    );

    return res.status(200).json({
      success: true,
      message: 'A new password reset code has been sent to your email'
    });

  } catch (error) {
    console.error('Resend Password Reset OTP Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Could not resend password reset OTP. Please try again.'
    });
  }
};

// USER LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter email and password'
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been blocked'
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in'
      });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// RESET USER PASSWORD
const resetPassword = async (req, res) => {
  try {
    const { resetToken, password } = req.body;

    // Check required fields
    if (!resetToken || !password) {
      return res.status(400).json({
        success: false,
        message: 'Reset token and new password are required'
      });
    }

    // Validate password
const hasMinimumLength = password.length >= 8;
const hasUppercase = /[A-Z]/.test(password);
const hasLowercase = /[a-z]/.test(password);
const hasNumber = /[0-9]/.test(password);
const hasSpecialCharacter = /[^A-Za-z0-9\s]/.test(password);
const hasNoSpaces = !/\s/.test(password);

if (
  !hasMinimumLength ||
  !hasUppercase ||
  !hasLowercase ||
  !hasNumber ||
  !hasSpecialCharacter ||
  !hasNoSpaces
) {
  return res.status(400).json({
    success: false,
    message: 'Password must contain at least 8 characters, uppercase, lowercase, a number and a special character. Spaces are not allowed.'
  });
}

    // Verify the temporary reset token
    const decoded = jwt.verify(
      resetToken,
      process.env.JWT_SECRET
    );

    // Make sure this token is specifically for password reset
    if (decoded.purpose !== 'password-reset') {
      return res.status(401).json({
        success: false,
        message: 'Invalid password reset token'
      });
    }

    // Find the user
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Hash the submitted reset token
    const submittedTokenHash = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Check whether the token matches the stored hash
    if (
      !user.resetPasswordTokenHash ||
      user.resetPasswordTokenHash !== submittedTokenHash
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or already used reset token'
      });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;

    // Clear the reset token so it cannot be reused
    user.resetPasswordTokenHash = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully. You can now log in.'
    });

  } catch (error) {
    if (error.name === 'TokenExpiredError' ||
        error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Reset link has expired or is invalid. Please try again.'
      });
    }

    console.error('Reset Password Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

//EXPORT FUNCTIONS
module.exports = {
  signup,
  forgotPassword,
  verifyResetPasswordOTP,
  resetPassword,
  verifyEmailOTP,
  resendEmailOTP,
  resendResetPasswordOTP,
  login
};
