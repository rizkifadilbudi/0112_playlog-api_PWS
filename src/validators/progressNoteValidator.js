const { body, param } = require('express-validator');

const progressNoteIdParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('ID catatan progres harus berupa angka positif.'),
];

const createProgressNoteValidator = [
  body('play_log_id')
    .notEmpty()
    .withMessage('play_log_id wajib diisi.')
    .isInt({ min: 1 })
    .withMessage('play_log_id harus berupa angka positif.'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Judul catatan progres wajib diisi.')
    .isLength({ max: 120 })
    .withMessage('Judul catatan progres maksimal 120 karakter.'),
  body('note')
    .trim()
    .notEmpty()
    .withMessage('Isi catatan progres wajib diisi.')
    .isLength({ max: 5000 })
    .withMessage('Isi catatan maksimal 5000 karakter.'),
  body('logged_at')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('logged_at harus berformat ISO8601 valid.'),
];

const updateProgressNoteValidator = [
  ...progressNoteIdParamValidator,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Judul catatan progres tidak boleh kosong.')
    .isLength({ max: 120 })
    .withMessage('Judul catatan progres maksimal 120 karakter.'),
  body('note')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Isi catatan progres tidak boleh kosong.')
    .isLength({ max: 5000 })
    .withMessage('Isi catatan maksimal 5000 karakter.'),
  body('logged_at')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('logged_at harus berformat ISO8601 valid.'),
];

module.exports = {
  progressNoteIdParamValidator,
  createProgressNoteValidator,
  updateProgressNoteValidator,
};
