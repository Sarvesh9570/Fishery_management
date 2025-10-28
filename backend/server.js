const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const authRoutes = require('./routes/authRoutes');
const fishRoutes = require('./routes/fishRoutes');
const orderRoutes = require('./routes/orderRoutes');
const fishermanRoutes = require('./routes/fishermanRoutes');
const auth = require('./middleware/authMiddleware');
const authorize = require('./middleware/roleMiddleware');

const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

app.use('/api/auth', authRoutes);
app.use('/api/fish', fishRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/fishermen', fishermanRoutes);

// Example of protected route
app.get('/api/protected', auth, (req, res) => {
    res.json({ msg: `Welcome ${req.user.role}, your ID is ${req.user.id}` });
});

app.get('/', (req, res) => {
    res.send('API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
