const express = require('express');
const router = express.Router();
const { getFish, addFish, updateFish, deleteFish } = require('../controllers/fishController');
const auth = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');

router.get('/', auth, getFish); // Accessible by both fisherman and buyer (needs auth to know who is requesting)
router.post('/', auth, authorize(['fisherman']), addFish);
router.put('/:id', auth, authorize(['fisherman']), updateFish);
router.delete('/:id', auth, authorize(['fisherman']), deleteFish);

module.exports = router;

