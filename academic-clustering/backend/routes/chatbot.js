const express = require('express');
const router = express.Router();
const { chat, getSuggestedQuestions } = require('../controllers/chatbotController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/chat', chat);
router.get('/suggestions', getSuggestedQuestions);

module.exports = router;
