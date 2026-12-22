const { Op } = require('sequelize');
const { ProgressNote, PlayLog, Game } = require('../models');
const AppError = require('../utils/AppError');
const { sendSuccess, asyncHandler } = require('../utils/response');
const { deleteFileIfExists } = require('../middlewares/upload');

const getMyProgressNotes = asyncHandler(async (req, res) => {
  const { play_log_id, search, page = 1, limit = 10 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (pageNum - 1) * limitNum;

  const where = {};
  if (play_log_id) {
    where.play_log_id = parseInt(play_log_id, 10);
  }
  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { note: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const { count, rows } = await ProgressNote.findAndCountAll({
    where,
    include: [
      {
        model: PlayLog,
        as: 'playLog',
        where: { user_id: req.user.id },
        attributes: ['id', 'status', 'progress_percent', 'hours_played'],
        include: [
          {
            model: Game,
            as: 'game',
            attributes: ['id', 'title', 'platform', 'cover_url'],
          },
        ],
      },
    ],
    order: [['logged_at', 'DESC']],
    limit: limitNum,
    offset,
  });

  return sendSuccess(res, 200, 'Daftar catatan progres berhasil diambil.', rows, {
    total: count,
    page: pageNum,
    limit: limitNum,
    total_pages: Math.ceil(count / limitNum),
  });
});

const getProgressNoteById = asyncHandler(async (req, res, next) => {
  const note = await ProgressNote.findByPk(req.params.id, {
    include: [
      {
        model: PlayLog,
        as: 'playLog',
        include: [{ model: Game, as: 'game', attributes: ['id', 'title', 'platform'] }],
      },
    ],
  });

  if (!note) {
    return next(new AppError('Catatan progres tidak ditemukan.', 404));
  }

  if (note.playLog.user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Anda tidak memiliki akses ke catatan progres ini.', 403));
  }

  return sendSuccess(res, 200, 'Detail catatan progres berhasil diambil.', note);
});

const createProgressNote = asyncHandler(async (req, res, next) => {
  const { play_log_id, title, note, logged_at } = req.body;

  const playLog = await PlayLog.findByPk(play_log_id);
  if (!playLog) {
    return next(new AppError('Play log tidak ditemukan.', 404));
  }

  if (playLog.user_id !== req.user.id) {
    return next(new AppError('Anda hanya dapat menambahkan catatan pada backlog milik sendiri.', 403));
  }

  const screenshot_url = req.file ? `/uploads/screenshots/${req.file.filename}` : null;

  const created = await ProgressNote.create({
    play_log_id,
    title,
    note,
    screenshot_url,
    logged_at: logged_at || new Date(),
  });

  return sendSuccess(res, 201, 'Catatan progres berhasil ditambahkan.', created);
});

const updateProgressNote = asyncHandler(async (req, res, next) => {
  const progressNote = await ProgressNote.findByPk(req.params.id, {
    include: [{ model: PlayLog, as: 'playLog' }],
  });

  if (!progressNote) {
    return next(new AppError('Catatan progres tidak ditemukan.', 404));
  }

  if (progressNote.playLog.user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Anda tidak berhak mengubah catatan progres ini.', 403));
  }

  const { title, note, logged_at } = req.body;
  if (title !== undefined) progressNote.title = title;
  if (note !== undefined) progressNote.note = note;
  if (logged_at !== undefined) progressNote.logged_at = logged_at;

  if (req.file) {
    if (progressNote.screenshot_url) {
      deleteFileIfExists(progressNote.screenshot_url);
    }
    progressNote.screenshot_url = `/uploads/screenshots/${req.file.filename}`;
  }

  await progressNote.save();

  return sendSuccess(res, 200, 'Catatan progres berhasil diperbarui.', progressNote);
});

const deleteProgressNote = asyncHandler(async (req, res, next) => {
  const progressNote = await ProgressNote.findByPk(req.params.id, {
    include: [{ model: PlayLog, as: 'playLog' }],
  });

  if (!progressNote) {
    return next(new AppError('Catatan progres tidak ditemukan.', 404));
  }

  if (progressNote.playLog.user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Anda tidak berhak menghapus catatan progres ini.', 403));
  }

  if (progressNote.screenshot_url) {
    deleteFileIfExists(progressNote.screenshot_url);
  }

  await progressNote.destroy();

  return sendSuccess(res, 200, 'Catatan progres berhasil dihapus.');
});

module.exports = {
  getMyProgressNotes,
  getProgressNoteById,
  createProgressNote,
  updateProgressNote,
  deleteProgressNote,
};
