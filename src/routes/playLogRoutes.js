const express = require('express');
const playLogController = require('../controllers/playLogController');
const { authenticate } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  playLogIdParamValidator,
  createPlayLogValidator,
  updatePlayLogValidator,
} = require('../validators/playLogValidator');

const router = express.Router();

router.use(authenticate);

router.get('/', playLogController.getMyPlayLogs);
router.get('/:id', playLogIdParamValidator, validate, playLogController.getPlayLogById);
router.post('/', createPlayLogValidator, validate, playLogController.createPlayLog);
router.put('/:id', updatePlayLogValidator, validate, playLogController.updatePlayLog);
router.delete('/:id', playLogIdParamValidator, validate, playLogController.deletePlayLog);

module.exports = router;
