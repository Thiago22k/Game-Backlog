const express = require('express');
const router = express.Router();
const badgeController = require('../controllers/badge.controller');
const { authenticateToken, optionalAuth } = require('../middlewares/auth');

router.get('/user/:username', optionalAuth, badgeController.getUserBadges);
router.put('/featured', authenticateToken, badgeController.updateFeaturedBadges);

module.exports = router;