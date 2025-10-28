const pool = require('../config/db');

exports.listFishermen = async (req, res) => {
	try {
		const [rows] = await pool.query(
			"SELECT id, name, email FROM users WHERE role = 'fisherman' ORDER BY name"
		);
		res.json(rows);
	} catch (err) {
		console.error(err);
		res.status(500).json({ msg: 'Server error' });
	}
};

exports.listFishermanFish = async (req, res) => {
	const { id } = req.params;
	try {
		const [rows] = await pool.query(
			'SELECT id, name, type, price, quantity, image_url, created_by FROM fish WHERE created_by = ?',
			[id]
		);
		res.json(rows);
	} catch (err) {
		console.error(err);
		res.status(500).json({ msg: 'Server error' });
	}
};

exports.listFishermenWithFish = async (_req, res) => {
	try {
		const [rows] = await pool.query(
			`SELECT u.id AS fisherman_id, u.name AS fisherman_name, u.email,
				f.id AS fish_id, f.name AS fish_name, f.type, f.price, f.quantity, f.image_url
			FROM users u
			LEFT JOIN fish f ON f.created_by = u.id
			WHERE u.role = 'fisherman'
			ORDER BY u.name`
		);
		const map = new Map();
		for (const r of rows) {
			if (!map.has(r.fisherman_id)) {
				map.set(r.fisherman_id, {
					id: r.fisherman_id,
					name: r.fisherman_name,
					email: r.email,
					fish: []
				});
			}
			if (r.fish_id) {
				map.get(r.fisherman_id).fish.push({
					id: r.fish_id,
					name: r.fish_name,
					type: r.type,
					price: Number(r.price),
					quantity: r.quantity,
					image_url: r.image_url || null
				});
			}
		}
		res.json(Array.from(map.values()));
	} catch (err) {
		console.error(err);
		res.status(500).json({ msg: 'Server error' });
	}
};
