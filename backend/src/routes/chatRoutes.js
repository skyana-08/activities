import express from 'express';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// In-memory storage (in production, use a database)
let chatRooms = [];
let users = {};

// Get all chat rooms
router.get('/rooms', (req, res) => {
  res.json({
    rooms: chatRooms.map(room => ({
      id: room.id,
      name: room.name,
      createdBy: room.createdBy,
      createdAt: room.createdAt,
      userCount: room.users.length
    }))
  });
});

// Create a new chat room
router.post('/rooms', (req, res) => {
  const { name, createdBy } = req.body;
  
  if (!name || !createdBy) {
    return res.status(400).json({ error: 'Name and createdBy are required' });
  }

  const newRoom = {
    id: uuidv4(),
    name,
    createdBy,
    createdAt: new Date(),
    users: [],
    messages: []
  };

  chatRooms.push(newRoom);
  res.status(201).json(newRoom);
});

// Get messages from a room
router.get('/rooms/:roomId/messages', (req, res) => {
  const { roomId } = req.params;
  const room = chatRooms.find(r => r.id === roomId);

  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }

  res.json({ messages: room.messages });
});

// Join a room
router.post('/rooms/:roomId/join', (req, res) => {
  const { roomId } = req.params;
  const { userId, username } = req.body;

  const room = chatRooms.find(r => r.id === roomId);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }

  // Add user to room
  if (!room.users.some(u => u.id === userId)) {
    room.users.push({ id: userId, username, joinedAt: new Date() });
  }

  // Store user info
  users[userId] = { username, lastSeen: new Date() };

  res.json({ success: true, room });
});

// Leave a room
router.post('/rooms/:roomId/leave', (req, res) => {
  const { roomId } = req.params;
  const { userId } = req.body;

  const room = chatRooms.find(r => r.id === roomId);
  if (room) {
    room.users = room.users.filter(u => u.id !== userId);
  }

  res.json({ success: true });
});

// User authentication (simplified)
router.post('/auth/login', (req, res) => {
  const { username } = req.body;
  const userId = uuidv4();
  
  users[userId] = {
    username,
    userId,
    createdAt: new Date()
  };

  res.json({ userId, username });
});

export default router;