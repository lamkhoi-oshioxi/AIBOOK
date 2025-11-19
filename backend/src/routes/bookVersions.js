const express = require('express');
const router = express.Router();
const bookVersionController = require('../controllers/bookVersionController');
const auth = require('../middleware/auth');

// Tất cả routes đều yêu cầu auth
router.get('/:bookId/versions', auth, bookVersionController.getVersions);
router.get('/:bookId/versions/:versionNumber', auth, bookVersionController.getVersionById);
router.post('/:bookId/versions', auth, bookVersionController.createVersion);
router.post('/:bookId/versions/:versionNumber/restore', auth, bookVersionController.restoreVersion);
router.delete('/:bookId/versions/:versionNumber', auth, bookVersionController.deleteVersion);

module.exports = router;
