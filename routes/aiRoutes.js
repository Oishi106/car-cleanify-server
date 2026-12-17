const express = require('express');
const router = express.Router();
const { recommendDetailingPlan, transcribeVoiceToText } = require('../controllers/aiController');

router.post('/recommend', recommendDetailingPlan);
router.post('/transcribe', transcribeVoiceToText);

module.exports = router;
