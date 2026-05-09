const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const validator = require('validator');
const isDisposableEmail = require('is-disposable-email');

const rateLimit = require('express-rate-limit');
const Otp = require('../models/Otp');

const otpLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 3, // Limit each IP to 3 OTP requests per windowMs
  message: { message: 'Too many OTP requests from this IP, please try again after 5 minutes' },
});

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Send OTP to email
// @route   POST /api/auth/send-otp
router.post('/send-otp', otpLimiter, async (req, res) => {
  const { email } = req.body;

  if (!email || !validator.isEmail(email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  if (isDisposableEmail(email)) {
    return res.status(400).json({ message: "Disposable emails are not allowed" });
  }

  const normalizedEmail = email.toLowerCase();

  try {
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`[DEV] OTP for ${normalizedEmail} is ${otpCode}`);

    await Otp.deleteMany({ email: normalizedEmail });
    await Otp.create({ email: normalizedEmail, otp: otpCode });

    res.status(200).json({ message: 'OTP sent successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Register a new user
// @route   POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, otp } = req.body;

  if (!email || !validator.isEmail(email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  if (isDisposableEmail(email)) {
    return res.status(400).json({ message: "Disposable emails are not allowed" });
  }

  if (!otp) {
    return res.status(400).json({ message: "OTP is required" });
  }

  const normalizedEmail = email.toLowerCase();

  try {
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const otpRecord = await Otp.findOne({ email: normalizedEmail });
    if (!otpRecord) {
      return res.status(400).json({ message: "OTP expired or invalid" });
    }

    // Check strict 10 minute expiration due to MongoDB TTL delay
    const now = new Date();
    const otpCreatedAt = new Date(otpRecord.createdAt);
    const diffMins = Math.abs(now - otpCreatedAt) / 60000;
    if (diffMins > 10) {
      await Otp.deleteOne({ email: normalizedEmail });
      return res.status(400).json({ message: "OTP expired" });
    }

    const isMatch = await otpRecord.matchOtp(otp);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect OTP" });
    }

    const user = await User.create({ name, email: normalizedEmail, password });
    await Otp.deleteOne({ email: normalizedEmail });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !validator.isEmail(email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  const normalizedEmail = email.toLowerCase();

  try {
    const user = await User.findOne({ email: normalizedEmail });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
