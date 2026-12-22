const express = require('express');
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  userIdParamValidator,
  updateUserRoleValidator,
} = require('../validators/userValidator');

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.get('/', userController.getAllUsers);
router.get('/:id', userIdParamValidator, validate, userController.getUserById);
router.patch('/:id/role', updateUserRoleValidator, validate, userController.updateUserRole);
router.delete('/:id', userIdParamValidator, validate, userController.deleteUser);

module.exports = router;
