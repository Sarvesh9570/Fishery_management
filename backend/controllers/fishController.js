const pool = require('../config/db');

// @desc    Get all fish
// @route   GET /api/fish
// @access  Public (for now, will be protected later)
exports.getFish = async (req, res) => {
    try {
        const [fish] = await pool.query('SELECT * FROM fish');
        res.json(fish);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// @desc    Add new fish
// @route   POST /api/fish
// @access  Private (Fisherman)
exports.addFish = async (req, res) => {
    const { name, type, price, quantity, image_url } = req.body;

    // Input validation
    if (!name || !type || !price || !quantity) {
        return res.status(400).json({ msg: 'Please enter all required fields: name, type, price, quantity' });
    }
    if (price <= 0 || quantity <= 0) {
        return res.status(400).json({ msg: 'Price and quantity must be positive values' });
    }

    try {
        const newFish = { name, type, price, quantity, image_url, created_by: req.user.id };
        const [result] = await pool.query('INSERT INTO fish SET ?', newFish);
        res.status(201).json({ msg: 'Fish added successfully', fishId: result.insertId });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// @desc    Update a fish record
// @route   PUT /api/fish/:id
// @access  Private (Fisherman)
exports.updateFish = async (req, res) => {
    const { id } = req.params;
    const { name, type, price, quantity, image_url } = req.body;

    // Input validation
    if (!name || !type || !price || !quantity) {
        return res.status(400).json({ msg: 'Please enter all required fields: name, type, price, quantity' });
    }
    if (price <= 0 || quantity <= 0) {
        return res.status(400).json({ msg: 'Price and quantity must be positive values' });
    }

    try {
        // Check if fish exists and is created by the current fisherman
        const [fish] = await pool.query('SELECT * FROM fish WHERE id = ?', [id]);
        if (fish.length === 0) {
            return res.status(404).json({ msg: 'Fish not found' });
        }
        if (fish[0].created_by !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized to update this fish' });
        }

        const updatedFish = { name, type, price, quantity, image_url };
        await pool.query('UPDATE fish SET ? WHERE id = ?', [updatedFish, id]);
        res.json({ msg: 'Fish updated successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// @desc    Delete a fish record
// @route   DELETE /api/fish/:id
// @access  Private (Fisherman)
exports.deleteFish = async (req, res) => {
    const { id } = req.params;

    try {
        // Check if fish exists and is created by the current fisherman
        const [fish] = await pool.query('SELECT * FROM fish WHERE id = ?', [id]);
        if (fish.length === 0) {
            return res.status(404).json({ msg: 'Fish not found' });
        }
        if (fish[0].created_by !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized to delete this fish' });
        }

        await pool.query('DELETE FROM fish WHERE id = ?', [id]);
        res.json({ msg: 'Fish deleted successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

