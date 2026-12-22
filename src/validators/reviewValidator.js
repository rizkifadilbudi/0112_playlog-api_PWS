const { body, param } = require('express-validator');

const reviewIdParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('ID review harus berupa angka positif.'),
];

const createReviewValidator = [
  body('game_id')
    .notEmpty()
    .withMessage('game_id wajib diisi.')
    .isInt({ min: 1 })
    .withMessage('game_id harus berupa angka positif.'),
  body('rating')
    .notEmpty()
    .withMessage('Rating wajib diisi.')
    .isInt({ min: 1, max: 10 })
    .withMessage('Rating harus berupa angka antara 1 hingga 10.'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Judul review wajib diisi.')
    .isLength({ max: 150 })
    .withMessage('Judul review maksimal 150 karakter.'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Isi review wajib diisi.')
    .isLength({ min: 10, max: 5000 })
    .withMessage('Isi review minimal 10 karakter dan maksimal 5000 karakter.'),
  body('is_spoiler')
    .optional()
    .isBoolean()
    .withMessage('is_spoiler harus berupa boolean (true/false).'),
];

const updateReviewValidator = [
  ...reviewIdParamValidator,
  body('rating')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Rating harus berupa angka antara 1 hingga 10.'),
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Judul review tidak boleh kosong.')
    .isLength({ max: 150 })
    .withMessage('Judul review maksimal 150 karakter.'),
  body('content')
    .optional()
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Isi review minimal 10 karakter dan maksimal 5000 karakter.'),
  body('is_spoiler')
    .optional()
    .isBoolean()
    .withMessage('is_spoiler harus berupa boolean (true/false).'),
];

module.exports = {
  reviewIdParamValidator,
  createReviewValidator,
  updateReviewValidator,
};
