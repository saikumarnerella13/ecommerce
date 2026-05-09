const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const mailSender = require('../utils/mailSender');

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
  },
  otp: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 600, // Document automatically deletes after 10 minutes (600 seconds)
  },
});

async function sendVerificationEmail(email, otp) {
  try {
    console.log("Attempting to send email to:", email);
    await mailSender(
      email,
      "Verification Email from MyStore",
      `<h1>Please confirm your OTP</h1>
       <p>Here is your OTP code: <b>${otp}</b></p>`
    );
    console.log("Email sent successfully!");
  } catch (error) {
    console.error("Detailed Email Error:", error);
    throw error;
  }
}

// Send email and hash the OTP before saving
otpSchema.pre('save', async function (next) {
  if (this.isNew) {
    await sendVerificationEmail(this.email, this.otp);
  }

  if (this.isModified('otp')) {
    const salt = await bcrypt.genSalt(10);
    this.otp = await bcrypt.hash(this.otp, salt);
  }
  next();
});

// Method to verify OTP
otpSchema.methods.matchOtp = async function (enteredOtp) {
  return await bcrypt.compare(enteredOtp, this.otp);
};

module.exports = mongoose.model('Otp', otpSchema);
