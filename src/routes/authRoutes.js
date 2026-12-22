const express = require('express');
const authController = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');
const { authLimiter } = require('../middlewares/rateLimiter');
const { uploadAvatar } = require('../middlewares/upload');
const validate = require('../middlewares/validate');
const {
  registerValidator,
  loginValidator,
  refreshTokenValidator,
  updateProfileValidator,
} = require('../validators/authValidator');

const router = express.Router();

router.post('/register', authLimiter, registerValidator, validate, authController.register);
router.post('/login', authLimiter, loginValidator, validate, authController.login);
router.post('/refresh', authLimiter, refreshTokenValidator, validate, authController.refresh);
router.post('/logout', authenticate, refreshTokenValidator, validate, authController.logout);

router.get('/me', authenticate, authController.getMe);
router.put(
  '/me',
  authenticate,
  uploadAvatar,
  updateProfileValidator,
  validate,
  authController.updateMe
);

module.exports = router;
