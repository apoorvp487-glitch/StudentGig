import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

// Config imports
import connectDB from './config/db.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import proposalRoutes from './routes/proposalRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

// Middleware imports
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const server = http.createServer(app);

// Socket.io Setup
const io = new Server(server, {
  pingTimeout: 60000,
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: false, // Allows image load from Cloudinary/other origins
}));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/proposals', proposalRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// Fallback Route for Health Check
app.get('/', (req, res) => {
  res.json({ message: 'StudentGig API is running smoothly' });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Socket.io Real-Time Communications
io.on('connection', (socket) => {
  console.log('Connected to socket.io');

  // Setup connection room for user
  socket.on('setup', (userData) => {
    socket.join(userData._id);
    console.log(`User joined personal room: ${userData._id}`);
    socket.emit('connected');
  });

  // Join a Chat Room
  socket.on('join chat', (room) => {
    socket.join(room);
    console.log(`User Joined Chat Room: ${room}`);
  });

  // Typing Indicators
  socket.on('typing', (room) => socket.in(room).emit('typing'));
  socket.on('stop typing', (room) => socket.in(room).emit('stop typing'));

  // Handle New Messages
  socket.on('new message', (newMessageReceived) => {
    const chat = newMessageReceived.chat;
    if (!chat || !chat.participants) return console.log('Chat participants undefined');

    chat.participants.forEach((user) => {
      // Exclude sender
      const userId = typeof user === 'object' ? user._id : user;
      if (userId === newMessageReceived.sender._id) return;

      socket.in(userId).emit('message received', newMessageReceived);
    });
  });

  // Handle Real-Time Notifications
  socket.on('new notification', (notification) => {
    if (notification.recipient) {
      const recipientId = typeof notification.recipient === 'object' ? notification.recipient._id : notification.recipient;
      socket.in(recipientId).emit('notification received', notification);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected from socket');
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
