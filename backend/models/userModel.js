
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      minlength: 6
    },

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },

    isBlocked: {
      type: Boolean,
      default: false
    },

    // Email verification status
   isEmailVerified: {
  type: Boolean,
  default: true
},

    // Hashed OTP
    otp: {
      type: String,
      default: null
    },

    // OTP expiration time
    otpExpiresAt: {
      type: Date,
      default: null
    },

    // Failed OTP attempts
    otpAttempts: {
      type: Number,
      default: 0
    },
    // Password reset OTP fields
resetPasswordOTP: {
  type: String,
  default: null
},

resetPasswordOTPExpiresAt: {
  type: Date,
  default: null
},

resetPasswordOTPAttempts: {
  type: Number,
  default: 0
},
resetPasswordTokenHash: {
  type: String,
  default: null
}
  },
  {
    timestamps: true
  }
);

const User = mongoose.model('User', userSchema);

module.exports = User;
