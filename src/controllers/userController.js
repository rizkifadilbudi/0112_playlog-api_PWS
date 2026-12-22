const { Op } = require('sequelize');
const { User } = require('../models');
const AppError = require('../utils/AppError');
const { sendSuccess, asyncHandler } = require('../utils/response');
const { deleteFileIfExists } = require('../middlewares/upload');

const getAllUsers = asyncHandler(async (req, res) => {
  const { search, role, page = 1, limit = 10 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (pageNum - 1) * limitNum;

  const where = {};
  if (search) {
    where[Op.or] = [
      { username: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
    ];
  }
  if (role && ['user', 'admin'].includes(role)) {
    where.role = role;
  }

  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: { exclude: ['password_hash'] },
    order: [['created_at', 'DESC']],
    limit: limitNum,
    offset,
  });

  return sendSuccess(res, 200, 'Daftar pengguna berhasil diambil.', rows, {
    total: count,
    page: pageNum,
    limit: limitNum,
    total_pages: Math.ceil(count / limitNum),
  });
});

const getUserById = asyncHandler(async (req, res, next) => {
  const user = await User.findByPk(req.params.id, {
    attributes: { exclude: ['password_hash'] },
  });

  if (!user) {
    return next(new AppError('Pengguna tidak ditemukan.', 404));
  }

  return sendSuccess(res, 200, 'Detail pengguna berhasil diambil.', user);
});

const updateUserRole = asyncHandler(async (req, res, next) => {
  const user = await User.findByPk(req.params.id);
  if (!user) {
    return next(new AppError('Pengguna tidak ditemukan.', 404));
  }

  if (user.id === req.user.id && req.body.role !== 'admin') {
    return next(new AppError('Admin tidak dapat menurunkan role dirinya sendiri.', 400));
  }

  user.role = req.body.role;
  await user.save();

  return sendSuccess(res, 200, 'Role pengguna berhasil diperbarui.', user.toSafeJSON());
});

const deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByPk(req.params.id);
  if (!user) {
    return next(new AppError('Pengguna tidak ditemukan.', 404));
  }

  if (user.id === req.user.id) {
    return next(new AppError('Anda tidak dapat menghapus akun sendiri melalui endpoint admin.', 400));
  }

  if (user.avatar_url) {
    deleteFileIfExists(user.avatar_url);
  }

  await user.destroy();

  return sendSuccess(res, 200, 'Pengguna berhasil dihapus.');
});

module.exports = {
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser,
};
