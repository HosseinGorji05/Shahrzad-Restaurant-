require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const path = require('path');
const rateLimit = require('express-rate-limit');
const db = require('./database');
const bcrypt = require('bcrypt');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const pendingRegistrations = new Map();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please try again in 15 minutes.' },
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
});

const allowedOrigins = [
  // TODO: new domain, e.g. 'https://www.example.com' and 'https://example.com'
];

app.use(cors({
  origin(origin, callback) {
    if (!origin || process.env.NODE_ENV !== 'production') return callback(null, true);
    if (allowedOrigins.includes(origin) || /\.railway\.app$/.test(origin)) {
      return callback(null, true);
    }
    callback(new Error('Not allowed by CORS'));
  },
}));

app.use(express.json({ limit: '10kb' }));
app.use('/api/login', authLimiter);
app.use('/api/register', authLimiter);
app.use('/favorites', apiLimiter);
app.use(express.static(path.join(__dirname, '..')));

app.get('/', (req, res) => {
  res.redirect('/client/index.html');
});

app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ ok: true, database: 'connected' });
  } catch (err) {
    console.error('Health check failed:', err.message);
    res.status(500).json({ ok: false, database: 'error' });
  }
});

app.post('/api/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const registrationKey = `${email}-${password}`;
  if (pendingRegistrations.has(registrationKey)) {
    return res.status(429).json({
      error: 'DUPLICATE_REQUEST',
      message: 'Registration request already in progress',
    });
  }

  pendingRegistrations.set(registrationKey, true);

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.query(
      'INSERT INTO users (email, password) VALUES (?, ?) RETURNING id',
      [email, hashedPassword]
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      userId: result.rows[0].id,
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        error: 'EMAIL_EXISTS',
        message: 'An account with this email already exists',
      });
    }
    console.error('Registration error:', err.message);
    res.status(500).json({
      error: 'REGISTRATION_FAILED',
      message: 'Registration failed. Please try again.',
    });
  } finally {
    pendingRegistrations.delete(registrationKey);
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const result = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = result.rows[0];

    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    res.json({
      message: 'Login successful',
      userId: user.id,
      email: user.email,
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/favorites/add', async (req, res) => {
  const { userId, itemId } = req.body;

  try {
    const existing = await db.query(
      'SELECT id FROM user_favorites WHERE user_id = ? AND menu_item_id = ?',
      [userId, itemId]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        error: 'Item already in favorites',
        message: 'This item is already in your favorites',
      });
    }

    const result = await db.query(
      'INSERT INTO user_favorites (user_id, menu_item_id) VALUES (?, ?) RETURNING id',
      [userId, itemId]
    );

    res.json({ success: true, favoriteId: result.rows[0].id });
  } catch (err) {
    console.error('Add favorite error:', err.message);
    res.status(500).json({ error: 'Failed to add favorite' });
  }
});

app.get('/favorites/status/:userId/:itemId', async (req, res) => {
  const { userId, itemId } = req.params;

  try {
    const result = await db.query(
      'SELECT * FROM user_favorites WHERE user_id = ? AND menu_item_id = ?',
      [userId, itemId]
    );
    const favorite = result.rows[0];

    res.json({
      isfavorited: !!favorite,
      favoriteId: favorite?.id,
    });
  } catch (err) {
    console.error('Favorite status error:', err.message);
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/favorites/user/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const result = await db.query(
      'SELECT * FROM user_favorites WHERE user_id = ?',
      [userId]
    );

    const enrichedFavorites = result.rows.map((favorite) => ({
      ...favorite,
      ...menuItems[favorite.menu_item_id],
    }));

    res.json({
      success: true,
      favorites: enrichedFavorites,
      count: enrichedFavorites.length,
    });
  } catch (err) {
    console.error('Fetch favorites error:', err.message);
    res.status(500).json({ error: 'Failed to fetch favorites' });
  }
});

app.delete('/favorites/:favoriteId', async (req, res) => {
  const { favoriteId } = req.params;

  try {
    const result = await db.query(
      'DELETE FROM user_favorites WHERE id = ?',
      [favoriteId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Favorite not found' });
    }

    res.json({
      success: true,
      message: 'Favorite removed successfully',
      deletedId: favoriteId,
    });
  } catch (err) {
    console.error('Delete favorite error:', err.message);
    res.status(500).json({ error: 'Failed to delete favorite' });
  }
});

const menuItems = {
  // TODO: replace with the real menu (IDs, names, prices and images must match client/menu.html)
  201: {
    name: 'TODO: item name 1',
    price: null,
    image: '../photos/menu/item-201.jpg',
    description: 'TODO: tags',
  },
  202: {
    name: 'TODO: item name 2',
    price: null,
    image: '../photos/menu/item-202.jpg',
    description: 'TODO: tags',
  },
  203: {
    name: 'TODO: item name 3',
    price: null,
    image: '../photos/menu/item-203.jpg',
    description: 'TODO: tags',
  },
  204: {
    name: 'TODO: item name 4',
    price: null,
    image: '../photos/menu/item-204.jpg',
    description: 'TODO: tags',
  },
  205: {
    name: 'TODO: item name 5',
    price: null,
    image: '../photos/menu/item-205.jpg',
    description: 'TODO: tags',
  },
  206: {
    name: 'TODO: item name 6',
    price: null,
    image: '../photos/menu/item-206.jpg',
    description: 'TODO: tags',
  },
  207: {
    name: 'TODO: item name 7',
    price: null,
    image: '../photos/menu/item-207.jpg',
    description: 'TODO: tags',
  },
  208: {
    name: 'TODO: item name 8',
    price: null,
    image: '../photos/menu/item-208.jpg',
    description: 'TODO: tags',
  },
  209: {
    name: 'TODO: item name 9',
    price: null,
    image: '../photos/menu/item-209.jpg',
    description: 'TODO: tags',
  },
  210: {
    name: 'TODO: item name 10',
    price: null,
    image: '../photos/menu/item-210.jpg',
    description: 'TODO: tags',
  },
  211: {
    name: 'TODO: item name 11',
    price: null,
    image: '../photos/menu/item-211.jpg',
    description: 'TODO: tags',
  },
  212: {
    name: 'TODO: item name 12',
    price: null,
    image: '../photos/menu/item-212.jpg',
    description: 'TODO: tags',
  },
  213: {
    name: 'TODO: item name 13',
    price: null,
    image: '../photos/menu/item-213.jpg',
    description: 'TODO: tags',
  },
  214: {
    name: 'TODO: item name 14',
    price: null,
    image: '../photos/menu/item-214.jpg',
    description: 'TODO: tags',
  },
  215: {
    name: 'TODO: item name 15',
    price: null,
    image: '../photos/menu/item-215.jpg',
    description: 'TODO: tags',
  },
  216: {
    name: 'TODO: item name 16',
    price: null,
    image: '../photos/menu/item-216.jpg',
    description: 'TODO: tags',
  },
  217: {
    name: 'TODO: item name 17',
    price: null,
    image: '../photos/menu/item-217.jpg',
    description: 'TODO: tags',
  },
  218: {
    name: 'TODO: item name 18',
    price: null,
    image: '../photos/menu/item-218.jpg',
    description: 'TODO: tags',
  },
  219: {
    name: 'TODO: item name 19',
    price: null,
    image: '../photos/menu/item-219.jpg',
    description: 'TODO: tags',
  },
  220: {
    name: 'TODO: item name 20',
    price: null,
    image: '../photos/menu/item-220.jpg',
    description: 'TODO: tags',
  },
  221: {
    name: 'TODO: item name 21',
    price: null,
    image: '../photos/menu/item-221.jpg',
    description: 'TODO: tags',
  },
  222: {
    name: 'TODO: item name 22',
    price: null,
    image: '../photos/menu/item-222.jpg',
    description: 'TODO: tags',
  },
  223: {
    name: 'TODO: item name 23',
    price: null,
    image: '../photos/menu/item-223.jpg',
    description: 'TODO: tags',
  },
  224: {
    name: 'TODO: item name 24',
    price: null,
    image: '../photos/menu/item-224.jpg',
    description: 'TODO: tags',
  },
};

app.get('/menu/items', (req, res) => {
  res.json({ success: true, items: menuItems });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
