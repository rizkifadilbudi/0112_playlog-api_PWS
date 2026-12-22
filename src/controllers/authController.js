const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User, RefreshToken } = require('../models');
const AppError = require('../utils/AppError');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getRefreshTokenExpiryDate,
} = require('../utils/jwt');
const { sendSuccess, asyncHandler } = require('../utils/response');
const { deleteFileIfExists } = require('../middlewares/upload');

const register = asyncHandler(async (req, res, next) => {
  const { username, email, password, bio } = req.body;

  const existing = await User.findOne({
    where: {
      [Op.or]: [{ email }, { username }],
    },
  });

  if (existing) {
    return next(new AppError('Username atau email sudah terdaftar.', 409));
  }

  const password_hash = await bcrypt.hash(password, 10);

  const user = await User.create({
    username,
    email,
    password_hash,
    role: 'user',
    bio: bio || null,
  });

  return sendSuccess(res, 201, 'Registrasi berhasil.', {
    user: user.toSafeJSON(),
  });
});

const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ where: { email } });
  if (!user) {
    return next(new AppError('Email atau password salah.', 401));
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    return next(new AppError('Email atau password salah.', 401));
  }

  const payload = { id: user.id, role: user.role };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  await RefreshToken.create({
    user_id: user.id,
    token: refreshToken,
    expires_at: getRefreshTokenExpiryDate(),
    revoked: false,
  });

  return sendSuccess(res, 200, 'Login berhasil.', {
    user: user.toSafeJSON(),
    access_token: accessToken,
    refresh_token: refreshToken,
  });
});

const refresh = asyncHandler(async (req, res, next) => {
  const { refresh_token: incomingToken } = req.body;

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingToken);
  } catch (err) {
    return next(new AppError('Refresh token tidak valid atau sudah kedaluwarsa.', 401));
  }

  const storedToken = await RefreshToken.findOne({
    where: {
      token: incomingToken,
      user_id: decoded.id,
    },
  });

  if (!storedToken || storedToken.revoked || new Date(storedToken.expires_at) < new Date()) {
    return next(new AppError('Refresh token sudah dicabut atau kedaluwarsa.', 401));
  }

  const user = await User.findByPk(decoded.id);
  if (!user) {
    return next(new AppError('Pengguna tidak ditemukan.', 401));
  }

  // Rotate refresh token
  storedToken.revoked = true;
  await storedToken.save();

  const payload = { id: user.id, role: user.role };
  const newAccessToken = generateAccessToken(payload);
  const newRefreshToken = generateRefreshToken(payload);

  await RefreshToken.create({
    user_id: user.id,
    token: newRefreshToken,
    expires_at: getRefreshTokenExpiryDate(),
    revoked: false,
  });

  return sendSuccess(res, 200, 'Token berhasil diperbarui.', {
    access_token: newAccessToken,
    refresh_token: newRefreshToken,
  });
});

const logout = asyncHandler(async (req, res, next) => {
  const { refresh_token: incomingToken } = req.body;

  const storedToken = await RefreshToken.findOne({
    where: {
      token: incomingToken,
      user_id: req.user.id,
    },
  });

  if (!storedToken) {
    return next(new AppError('Refresh token tidak ditemukan.', 404));
  }

  storedToken.revoked = true;
  await storedToken.save();

  return sendSuccess(res, 200, 'Logout berhasil. Refresh token telah dicabut.');
});

const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, 'Profil pengguna berhasil diambil.', {
    user: req.user,
  });
});

const updateMe = asyncHandler(async (req, res, next) => {
  const user = await User.findByPk(req.user.id);
  if (!user) {
    return next(new AppError('Pengguna tidak ditemukan.', 404));
  }

  const { username, bio, password } = req.body;

  if (username && username !== user.username) {
    const duplicate = await User.findOne({ where: { username } });
    if (duplicate) {
      return next(new AppError('Username sudah digunakan.', 409));
    }
    user.username = username;
  }

  if (bio !== undefined) {
    user.bio = bio;
  }

  if (password) {
    user.password_hash = await bcrypt.hash(password, 10);
  }

  if (req.file) {
    if (user.avatar_url) {
      deleteFileIfExists(user.avatar_url);
    }
    user.avatar_url = `/uploads/avatars/${req.file.filename}`;
  }

  await user.save();

  return sendSuccess(res, 200, 'Profil berhasil diperbarui.', {
    user: user.toSafeJSON(),
  });
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
  updateMe,
};
