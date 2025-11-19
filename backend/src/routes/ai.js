const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const auth = require('../middleware/auth');

// All AI endpoints are protected (require login)
router.post('/suggest-plot', auth, aiController.suggestPlot);
router.post('/suggest-characters', auth, aiController.suggestCharacters);
router.post('/suggest-locations', auth, aiController.suggestLocations);
router.post('/expand-text', auth, aiController.expandText);
router.post('/summarize-text', auth, aiController.summarizeText);

module.exports = router;
