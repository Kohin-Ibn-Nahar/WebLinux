require('dotenv').config();
const express = require('express'), cors = require('cors'), helmet = require('helmet'), cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const { requireAuth, csrfHeader, errorHandler } = require('./middleware/auth');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) { console.error('Set a long JWT_SECRET in .env'); process.exit(1); }
const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());
app.use('/api', csrfHeader);
app.get('/api/health', (req, res) => res.json({ success: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/terminal', requireAuth, require('./routes/terminal'));
app.use('/api/files', requireAuth, require('./routes/files'));
app.use('/api/processes', requireAuth, require('./routes/processes'));
app.use('/api/users', requireAuth, require('./routes/users'));
app.use('/api/admin', require('./routes/admin'));
app.use((req, res) => res.status(404).json({ success: false, message: 'Not found' }));
app.use(errorHandler);

connectDB().then(() => app.listen(process.env.PORT || 5000, () => console.log('WebLinux API running')))
  .catch(e => { console.error('Startup failed:', e.message); process.exit(1); });
