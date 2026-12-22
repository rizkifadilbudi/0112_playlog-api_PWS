const { body, param } = require('express-validator');

const genreIdParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('ID genre harus berupa angka positif.'),
];

const createGenreValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Nama genre wajib diisi.')
    .isLength({ min: 2, max: 60 })
    .withMessage('Nama genre harus antara 2 hingga 60 karakter.'),
  body('slug')
    .optional()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Slug harus antara 2 hingga 60 karakter.')
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Slug hanya boleh mengandung huruf kecil, angka, dan tanda hubung.'),
];

const updateGenreValidator = [
  ...genreIdParamValidator,
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Nama genre harus antara 2 hingga 60 karakter.'),
  body('slug')
    .optional()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Slug harus antara 2 hingga 60 karakter.')
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Slug hanya boleh mengandung huruf kecil, angka, dan tanda hubung.'),
];

module.exports = {
  genreIdParamValidator,
  createGenreValidator,
  updateGenreValidator,
};
