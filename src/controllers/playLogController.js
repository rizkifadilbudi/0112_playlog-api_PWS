const { Op } = require('sequelize');
const { PlayLog, Game, Genre, ProgressNote } = require('../models');
const AppError = require('../utils/AppError');
const { sendSuccess, asyncHandler } = require('../utils/response');

const getMyPlayLogs = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 10 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (pageNum - 1) * limitNum;

  const where = { user_id: req.user.id };
  if (status && ['wishlist', 'playing', 'completed', 'dropped'].includes(status)) {
    where.status = status;
  }

  const gameWhere = {};
  if (search) {
    gameWhere[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { platform: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const { count, rows } = await PlayLog.findAndCountAll({
    where,
    include: [
      {
        model: Game,
        as: 'game',
        where: Object.keys(gameWhere).length > 0 ? gameWhere : undefined,
        include: [
          {
            model: Genre,
            as: 'genres',
            attributes: ['id', 'name', 'slug'],
            through: { attributes: [] },
          },
        ],
      },
    ],
    distinct: true,
    order: [['updated_at', 'DESC']],
    limit: limitNum,
    offset,
  });

  return sendSuccess(res, 200, 'Daftar backlog game berhasil diambil.', rows, {
    total: count,
    page: pageNum,
    limit: limitNum,
    total_pages: Math.ceil(count / limitNum),
  });
});

const getPlayLogById = asyncHandler(async (req, res, next) => {
  const playLog = await PlayLog.findByPk(req.params.id, {
    include: [
      {
        model: Game,
        as: 'game',
        include: [
          {
            model: Genre,
            as: 'genres',
            attributes: ['id', 'name', 'slug'],
            through: { attributes: [] },
          },
        ],
      },
      {
        model: ProgressNote,
        as: 'progressNotes',
        order: [['logged_at', 'DESC']],
      },
    ],
  });

  if (!playLog) {
    return next(new AppError('Data backlog tidak ditemukan.', 404));
  }

  if (playLog.user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Anda tidak memiliki akses ke data backlog ini.', 403));
  }

  return sendSuccess(res, 200, 'Detail backlog game berhasil diambil.', playLog);
});

const createPlayLog = asyncHandler(async (req, res, next) => {
  const {
    game_id,
    status = 'wishlist',
    progress_percent = 0,
    hours_played = 0,
    started_at = null,
    completed_at = null,
  } = req.body;

  const game = await Game.findByPk(game_id);
  if (!game) {
    return next(new AppError('Game tidak ditemukan di katalog.', 404));
  }

  const existing = await PlayLog.findOne({
    where: { user_id: req.user.id, game_id },
  });
  if (existing) {
    return next(new AppError('Game ini sudah ada di daftar backlog Anda.', 409));
  }

  const finalProgress = status === 'completed' ? 100 : progress_percent;

  const playLog = await PlayLog.create({
    user_id: req.user.id,
    game_id,
    status,
    progress_percent: finalProgress,
    hours_played,
    started_at,
    completed_at,
  });

  const result = await PlayLog.findByPk(playLog.id, {
    include: [{ model: Game, as: 'game' }],
  });

  return sendSuccess(res, 201, 'Game berhasil ditambahkan ke backlog.', result);
});

const updatePlayLog = asyncHandler(async (req, res, next) => {
  const playLog = await PlayLog.findByPk(req.params.id);
  if (!playLog) {
    return next(new AppError('Data backlog tidak ditemukan.', 404));
  }

  if (playLog.user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Anda tidak berhak mengubah data backlog ini.', 403));
  }

  const { status, progress_percent, hours_played, started_at, completed_at } = req.body;

  if (status !== undefined) playLog.status = status;
  if (progress_percent !== undefined) playLog.progress_percent = progress_percent;
  if (hours_played !== undefined) playLog.hours_played = hours_played;
  if (started_at !== undefined) playLog.started_at = started_at || null;
  if (completed_at !== undefined) playLog.completed_at = completed_at || null;

  if (status === 'completed' && progress_percent === undefined) {
    playLog.progress_percent = 100;
  }

  await playLog.save();

  const updated = await PlayLog.findByPk(playLog.id, {
    include: [{ model: Game, as: 'game' }],
  });

  return sendSuccess(res, 200, 'Data backlog berhasil diperbarui.', updated);
});

const deletePlayLog = asyncHandler(async (req, res, next) => {
  const playLog = await PlayLog.findByPk(req.params.id);
  if (!playLog) {
    return next(new AppError('Data backlog tidak ditemukan.', 404));
  }

  if (playLog.user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Anda tidak berhak menghapus data backlog ini.', 403));
  }

  await playLog.destroy();

  return sendSuccess(res, 200, 'Game berhasil dihapus dari backlog.');
});

module.exports = {
  getMyPlayLogs,
  getPlayLogById,
  createPlayLog,
  updatePlayLog,
  deletePlayLog,
};
