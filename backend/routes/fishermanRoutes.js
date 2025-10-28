const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const { listFishermen, listFishermanFish, listFishermenWithFish } = require('../controllers/fishermanController');

// Buyers can view fishermen lists and fish
router.get('/', auth, authorize(['buyer','fisherman']), listFishermen);
router.get('/with-fish', auth, authorize(['buyer','fisherman']), listFishermenWithFish);
router.get('/:id/fish', auth, authorize(['buyer','fisherman']), listFishermanFish);

module.exports = router;
