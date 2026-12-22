const { Op } = require('sequelize');
const { Review, Game, User } = require('../models');
const AppError = require('../utils/AppError');
const { sendSuccess, asyncHandler } = require('../utils/response');

const getAllReviews = asyncHandler(async (req, res) => {
  const { game_id, user_id, min_rating, is_spoiler, search, page = 1, limit = 10 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (pageNum - 1) * limitNum;

  const where = {};
  if (game_id) where.game_id = parseInt(game_id, 10);
  if (user_id) where.user_id = parseInt(user_id, 10);
  if (min_rating) where.rating = { [Op.gte]: parseInt(min_rating, 10) };
  if (is_spoiler === 'true' || is_spoiler === 'false') {
    where.is_spoiler = is_spoiler === 'true';
  }
  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { content: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const { count, rows } = await Review.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'username', 'avatar_url'],
      },
      {
        model: Game,
        as: 'game',
        attributes: ['id', 'title', 'platform', 'cover_url'],
      },
    ],
    order: [['created_at', 'DESC']],
    limit: limitNum,
    offset,
  });

  return sendSuccess(res, 200, 'Daftar review komunitas berhasil diambil.', rows, {
    total: count,
    page: pageNum,
    limit: limitNum,
    total_pages: Math.ceil(count / limitNum),
  });
});

const getReviewById = asyncHandler(async (req, res, next) => {
  const review = await Review.findByPk(req.params.id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'username', 'avatar_url'],
      },
      {
        model: Game,
        as: 'game',
        attributes: ['id', 'title', 'developer', 'platform', 'cover_url'],
      },
    ],
  });

  if (!review) {
    return next(new AppError('Review tidak ditemukan.', 404));
  }

  return sendSuccess(res, 200, 'Detail review berhasil diambil.', review);
});

const createReview = asyncHandler(async (req, res, next) => {
  const { game_id, rating, title, content, is_spoiler = false } = req.body;

  const game = await Game.findByPk(game_id);
  if (!game) {
    return next(new AppError('Game tidak ditemukan di katalog.', 404));
  }

  const existing = await Review.findOne({
    where: { user_id: req.user.id, game_id },
  });
  if (existing) {
    return next(new AppError('Anda sudah menulis review untuk game ini.', 409));
  }

  const review = await Review.create({
    user_id: req.user.id,
    game_id,
    rating,
    title,
    content,
    is_spoiler,
  });

  const result = await Review.findByPk(review.id, {
    include: [
      { model: User, as: 'user', attributes: ['id', 'username', 'avatar_url'] },
      { model: Game, as: 'game', attributes: ['id', 'title', 'platform'] },
    ],
  });

  return sendSuccess(res, 201, 'Review berhasil dipublikasikan.', result);
});

const updateReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findByPk(req.params.id);
  if (!review) {
    return next(new AppError('Review tidak ditemukan.', 404));
  }

  if (review.user_id !== req.user.id) {
    return next(new AppError('Anda hanya dapat mengubah review milik sendiri.', 403));
  }

  const { rating, title, content, is_spoiler } = req.body;
  if (rating !== undefined) review.rating = rating;
  if (title !== undefined) review.title = title;
  if (content !== undefined) review.content = content;
  if (is_spoiler !== undefined) review.is_spoiler = is_spoiler;

  await review.save();

  return sendSuccess(res, 200, 'Review berhasil diperbarui.', review);
});

const deleteReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findByPk(req.params.id);
  if (!review) {
    return next(new AppError('Review tidak ditemukan.', 404));
  }

  // Owner atau Admin (moderasi) dapat menghapus review
  if (review.user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Anda tidak berhak menghapus review ini.', 403));
  }

  await review.destroy();

  return sendSuccess(res, 200, 'Review berhasil dihapus.');
});

module.exports = {
  getAllReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
};
