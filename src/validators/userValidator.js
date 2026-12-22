const { body, param } = require('express-validator');

const userIdParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('ID pengguna harus berupa angka positif.'),
];

const updateUserRoleValidator = [
  ...userIdParamValidator,
  body('role')
    .notEmpty()
    .withMessage('Role wajib diisi.')
    .isIn(['user', 'admin'])
    .withMessage("Role harus berupa 'user' atau 'admin'."),
];

module.exports = {
  userIdParamValidator,
  updateUserRoleValidator,
};
