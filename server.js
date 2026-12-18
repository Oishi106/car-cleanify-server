const http = require('http');
const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const User = require('./models/User');

// Routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const userRoutes = require('./routes/userRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const shopRoutes = require('./routes/shopRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const chatRoutes = require('./routes/chatRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const aiRoutes = require('./routes/aiRoutes');
const blogRoutes = require('./routes/blogRoutes');
const teamRoutes = require('./routes/teamRoutes');
const { handleStripeWebhook } = require('./controllers/paymentController');

dotenv.config();

// DB connect
connectDB();

const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);

const clientOrigin = process.env.CLIENT_URL || 'http://localhost:3000';

// ──────────────────────────────
// Socket.io Real-Time Chat
// ──────────────────────────────
const io = new Server(server, {
  cors: {
    origin: clientOrigin,
    credentials: true,
  },
});

app.set('io', io);

const resolveSocketUser = async (token) => {
  if (!token || typeof token !== 'string') return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    return user && user.isActive ? user : null;
  } catch {
    try {
      const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET);
      const user = await User.findOne({
        $or: [{ _id: decoded.sub }, { email: decoded.email }],
      }).select('-password');
      return user && user.isActive ? user : null;
    } catch {
      return null;
    }
  }
};

io.use(async (socket, next) => {
  const token = socket.handshake.auth?.token;
  const user = await resolveSocketUser(token);
  if (!user) {
    return next(new Error('Not authorized'));
  }
  socket.user = user;
  next();
});

io.on('connection', (socket) => {
  const userId = String(socket.user._id);
  socket.join(`user:${userId}`);

  if (socket.user.role === 'admin') {
    socket.join('admins');
  }

  socket.on('chat:typing', ({ targetUserId, isTyping, mode } = {}) => {
    const typingPayload = {
      threadId: socket.user.role === 'admin' ? String(targetUserId || '') : userId,
      senderRole: socket.user.role,
      senderName: socket.user.name || socket.user.email,
      isTyping: Boolean(isTyping),
      mode: mode === 'recording' ? 'recording' : 'typing',
    };

    if (socket.user.role === 'admin' && targetUserId) {
      io.to(`user:${targetUserId}`).emit('chat:typing', typingPayload);
    } else if (socket.user.role !== 'admin') {
      io.to('admins').emit('chat:typing', typingPayload);
    }
  });
});

// ──────────────────────────────
// Middleware
// ──────────────────────────────
app.use(cors({
  origin: clientOrigin,
  credentials: true,
}));

// Static uploaded images (served cleanly outside Next.js watcher)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Stripe webhook requires raw body BEFORE express.json()
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logger (development only)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Rate limiter – brute force থেকে রক্ষা
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'development' ? 1000 : 200,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// ──────────────────────────────
// Routes
// ──────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/shop', shopRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/team', teamRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Server is running 🚀', env: process.env.NODE_ENV });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use(errorHandler);

// ──────────────────────────────
// Start server
// ──────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
