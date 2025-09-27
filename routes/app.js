
const express = require('express');
const router = express.Router();

const { chatbot, visualSearch, ecoTraceker } = require('../controllers/chatbot');
const { auth } = require('../middleware/auth');
const { imageUpload } = require('../utils/image.helper');

const upload = imageUpload;

router.post('/chatbot', auth, chatbot);
router.post('/visual-search', upload.single('image'), visualSearch);
router.post('/ecotracker', ecoTraceker);

module.exports = router;

