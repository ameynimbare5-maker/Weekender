import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { GroupMembership } from '../models/GroupMembership.js';
import { Message } from '../models/Message.js';

const parseCookies = (cookieHeader = '') => {
  return cookieHeader.split(';').reduce((acc, part) => {
    const [key, ...val] = part.trim().split('=');
    if (key) acc[key] = decodeURIComponent(val.join('='));
    return acc;
  }, {});
};

export const initSocketServer = (httpServer) => {
  const allowedOrigins = env.clientUrl.split(',').map((u) => u.trim());
  const io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || /^https:\/\/weekender.*\.vercel\.app$/.test(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers.cookie);
      const token = cookies.accessToken;
      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, env.jwtAccessSecret);
      const user = await User.findById(decoded.sub).select('name isBlocked');
      if (!user || user.isBlocked) return next(new Error('Account unavailable'));

      socket.user = { id: user._id.toString(), name: user.name };
      return next();
    } catch {
      return next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.user.id}`);

    socket.on('join_group', async (eventId) => {
      const membership = await GroupMembership.findOne({
        eventId,
        userId: socket.user.id,
        status: 'approved',
      });
      if (!membership) return;
      socket.join(`group:${eventId}`);
    });

    socket.on('send_message', async ({ eventId, content }) => {
      if (!content || !content.trim()) return;
      const membership = await GroupMembership.findOne({
        eventId,
        userId: socket.user.id,
        status: 'approved',
      });
      if (!membership) return;

      const msg = await Message.create({
        eventId,
        senderId: socket.user.id,
        content: content.trim().slice(0, 1000),
      });

      io.to(`group:${eventId}`).emit('new_message', {
        _id: msg._id,
        eventId: msg.eventId,
        content: msg.content,
        createdAt: msg.createdAt,
        senderId: { _id: socket.user.id, name: socket.user.name },
      });
    });
  });

  return io;
};
