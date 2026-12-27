import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import learningRoutes from './routes/learningRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import problemRoutes from './routes/problemRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import aiProxyRoutes from './routes/aiProxyRoutes.js';
import roadmapRoutes from './routes/roadmapRoutes.js';
import xpRoutes from './routes/xpRoutes.js';
import aptitudeRoutes from './routes/aptitudeRoutes.js';
import { initBattleSocket } from './sockets/battleSocket.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'] }
});

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/devpath';

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/learning', learningRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/problems', problemRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/ai-proxy', aiProxyRoutes);
app.use('/api/v1/roadmap', roadmapRoutes);
app.use('/api/v1/xp', xpRoutes);
app.use('/api/v1/aptitude', aptitudeRoutes);

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'DevPath API is running' });
});

// Initialize Socket.IO battle handlers
initBattleSocket(io);

// Database connection & Server start
mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB');
        httpServer.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Error connecting to MongoDB:', error);
    });
