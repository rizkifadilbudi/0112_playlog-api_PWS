const { body, param } = require('express-validator');

const VALID_STATUSES = ['wishlist', 'playing', 'completed', 'dropped'];

const playLogIdParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('ID play log harus berupa angka positif.'),
];

const createPlayLogValidator = [
  body('game_id')
    .notEmpty()
    .withMessage('game_id wajib diisi.')
    .isInt({ min: 1 })
    .withMessage('game_id harus berupa angka positif.'),
  body('status')
    .optional()
    .isIn(VALID_STATUSES)
    .withMessage(`Status harus salah satu dari: ${VALID_STATUSES.join(', ')}.`),
  body('progress_percent')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('progress_percent harus antara 0 hingga 100.'),
  body('hours_played')
    .optional()
    .isFloat({ min: 0, max: 99999.9 })
    .withMessage('hours_played harus berupa angka >= 0.'),
  body('started_at')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('started_at harus berformat tanggal valid (YYYY-MM-DD).'),
  body('completed_at')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('completed_at harus berformat tanggal valid (YYYY-MM-DD).'),
];

const updatePlayLogValidator = [
  ...playLogIdParamValidator,
  body('status')
    .optional()
    .isIn(VALID_STATUSES)
    .withMessage(`Status harus salah satu dari: ${VALID_STATUSES.join(', ')}.`),
  body('progress_percent')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('progress_percent harus antara 0 hingga 100.'),
  body('hours_played')
    .optional()
    .isFloat({ min: 0, max: 99999.9 })
    .withMessage('hours_played harus berupa angka >= 0.'),
  body('started_at')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('started_at harus berformat tanggal valid (YYYY-MM-DD).'),
  body('completed_at')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('completed_at harus berformat tanggal valid (YYYY-MM-DD).'),
];

module.exports = {
  playLogIdParamValidator,
  createPlayLogValidator,
  updatePlayLogValidator,
};
