const { User } = require('../models');
const { verifyAccessToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Akses ditolak. Token Bearer tidak ditemukan.', 401));
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return next(new AppError('Akses ditolak. Format token tidak valid.', 401));
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password_hash'] },
    });

    if (!user) {
      return next(new AppError('Pengguna pemilik token tidak ditemukan.', 401));
    }

    req.user = user;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Access token telah kedaluwarsa. Silakan refresh token.', 401));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(new AppError('Access token tidak valid.', 401));
    }
    return next(err);
  }
};

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Autentikasi diperlukan.', 401));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new AppError('Anda tidak memiliki izin untuk mengakses resource ini.', 403)
    );
  }

  return next();
};

module.exports = {
  authenticate,
  authorize,
};
