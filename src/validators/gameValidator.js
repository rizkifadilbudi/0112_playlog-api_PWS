const { body, param } = require('express-validator');

const gameIdParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('ID game harus berupa angka positif.'),
];

const createGameValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Judul game wajib diisi.')
    .isLength({ max: 150 })
    .withMessage('Judul game maksimal 150 karakter.'),
  body('developer')
    .trim()
    .notEmpty()
    .withMessage('Developer wajib diisi.')
    .isLength({ max: 100 })
    .withMessage('Developer maksimal 100 karakter.'),
  body('publisher')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Publisher maksimal 100 karakter.'),
  body('platform')
    .trim()
    .notEmpty()
    .withMessage('Platform wajib diisi.')
    .isLength({ max: 80 })
    .withMessage('Platform maksimal 80 karakter.'),
  body('release_year')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1970, max: 2100 })
    .withMessage('Tahun rilis harus antara 1970 hingga 2100.'),
  body('description')
    .optional({ nullable: true })
    .isLength({ max: 3000 })
    .withMessage('Deskripsi maksimal 3000 karakter.'),
];

const updateGameValidator = [
  ...gameIdParamValidator,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Judul game tidak boleh kosong.')
    .isLength({ max: 150 })
    .withMessage('Judul game maksimal 150 karakter.'),
  body('developer')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Developer tidak boleh kosong.')
    .isLength({ max: 100 })
    .withMessage('Developer maksimal 100 karakter.'),
  body('publisher')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Publisher maksimal 100 karakter.'),
  body('platform')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Platform tidak boleh kosong.')
    .isLength({ max: 80 })
    .withMessage('Platform maksimal 80 karakter.'),
  body('release_year')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1970, max: 2100 })
    .withMessage('Tahun rilis harus antara 1970 hingga 2100.'),
  body('description')
    .optional({ nullable: true })
    .isLength({ max: 3000 })
    .withMessage('Deskripsi maksimal 3000 karakter.'),
];

module.exports = {
  gameIdParamValidator,
  createGameValidator,
  updateGameValidator,
};
