const { body } = require('express-validator');

const registerValidator = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username wajib diisi.')
    .isLength({ min: 3, max: 50 })
    .withMessage('Username harus antara 3 hingga 50 karakter.')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username hanya boleh mengandung huruf, angka, dan underscore.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email wajib diisi.')
    .isEmail()
    .withMessage('Format email tidak valid.')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password wajib diisi.')
    .isLength({ min: 6 })
    .withMessage('Password minimal 6 karakter.'),
  body('bio')
    .optional({ nullable: true })
    .isLength({ max: 500 })
    .withMessage('Bio maksimal 500 karakter.'),
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email wajib diisi.')
    .isEmail()
    .withMessage('Format email tidak valid.')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password wajib diisi.'),
];

const refreshTokenValidator = [
  body('refresh_token')
    .notEmpty()
    .withMessage('refresh_token wajib diisi.'),
];

const updateProfileValidator = [
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Username harus antara 3 hingga 50 karakter.')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username hanya boleh mengandung huruf, angka, dan underscore.'),
  body('bio')
    .optional({ nullable: true })
    .isLength({ max: 500 })
    .withMessage('Bio maksimal 500 karakter.'),
  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Password baru minimal 6 karakter.'),
];

module.exports = {
  registerValidator,
  loginValidator,
  refreshTokenValidator,
  updateProfileValidator,
};
