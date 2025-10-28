const pool = require('../config/db');

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private (Buyer)
exports.createOrder = async (req, res) => {
	const { fish_id, quantity } = req.body;
	const buyer_id = req.user.id;

	// Coerce quantity to number and validate
	const quantityNum = Number(quantity);
	if (!fish_id || Number.isNaN(quantityNum)) {
		return res.status(400).json({ msg: 'Please enter all required fields: fish_id, quantity' });
	}
	if (quantityNum <= 0) {
		return res.status(400).json({ msg: 'Quantity must be a positive value' });
	}

	try {
		// Get fish price and check availability
		const [fish] = await pool.query('SELECT price, quantity FROM fish WHERE id = ?', [fish_id]);
		if (fish.length === 0) {
			return res.status(404).json({ msg: 'Fish not found' });
		}
		if (fish[0].quantity < quantityNum) {
			return res.status(400).json({ msg: 'Not enough fish in stock' });
		}

		const unitPrice = Number(fish[0].price);
		const totalPrice = unitPrice * quantityNum;

		// Create order
		await pool.query(
			'INSERT INTO orders (fish_id, buyer_id, quantity, total_price) VALUES (?, ?, ?, ?)',
			[fish_id, buyer_id, quantityNum, totalPrice]
		);

		// Update fish quantity
		await pool.query('UPDATE fish SET quantity = quantity - ? WHERE id = ?', [quantityNum, fish_id]);

		res.status(201).json({ msg: 'Order created successfully' });
	} catch (err) {
		console.error(err.message);
		res.status(500).send('Server error');
	}
};

// @desc    Get buyer's orders
// @route   GET /api/orders
// @access  Private (Buyer)
exports.getBuyerOrders = async (req, res) => {
	const buyer_id = req.user.id;

	try {
		const [orders] = await pool.query(
			`SELECT 
				o.id,
				f.name AS fish_name,
				f.type,
				f.price AS unit_price,
				o.quantity,
				o.total_price,
				o.order_date
			FROM orders o
			JOIN fish f ON o.fish_id = f.id
			WHERE o.buyer_id = ?`,
			[buyer_id]
		);
		res.json(orders);
	} catch (err) {
		console.error(err.message);
		res.status(500).send('Server error');
	}
};

