import { Server } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';

let io;
let chatRooms = []; // Should be the same instance as in routes

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Join a chat room
    socket.on('join_room', ({ roomId, userId, username }) => {
      socket.join(roomId);
      socket.roomId = roomId;
      socket.userId = userId;
      socket.username = username;

      // Find or create room
      let room = chatRooms.find(r => r.id === roomId);
      if (!room) {
        room = {
          id: roomId,
          name: `Room ${roomId}`,
          users: [],
          messages: []
        };
        chatRooms.push(room);
      }

      // Add user to room
      if (!room.users.some(u => u.id === userId)) {
        room.users.push({ id: userId, username, socketId: socket.id });
        
        // Broadcast user joined event
        socket.to(roomId).emit('user_joined', {
          userId,
          username,
          timestamp: new Date()
        });
      }

      // Send room info to the user
      socket.emit('room_info', {
        roomId,
        users: room.users,
        messageHistory: room.messages.slice(-50) // Last 50 messages
      });
    });

    // Send message
    socket.on('send_message', ({ roomId, userId, username, content }) => {
      const message = {
        id: uuidv4(),
        roomId,
        sender: { id: userId, username },
        content,
        timestamp: new Date()
      };

      // Store message
      const room = chatRooms.find(r => r.id === roomId);
      if (room) {
        room.messages.push(message);
      }

      // Broadcast message to room
      io.to(roomId).emit('receive_message', message);
    });

    // Leave room
    socket.on('leave_room', ({ roomId, userId, username }) => {
      socket.leave(roomId);
      
      const room = chatRooms.find(r => r.id === roomId);
      if (room) {
        room.users = room.users.filter(u => u.id !== userId);
        
        // Broadcast user left event
        socket.to(roomId).emit('user_left', {
          userId,
          username,
          timestamp: new Date()
        });
      }
    });

    // Typing indicator
    socket.on('typing', ({ roomId, userId, username }) => {
      socket.to(roomId).emit('user_typing', {
        userId,
        username,
        timestamp: new Date()
      });
    });

    // Stop typing
    socket.on('stop_typing', ({ roomId, userId }) => {
      socket.to(roomId).emit('user_stop_typing', { userId });
    });

    // Disconnect
    socket.on('disconnect', () => {
      if (socket.roomId && socket.userId) {
        const room = chatRooms.find(r => r.id === socket.roomId);
        if (room) {
          room.users = room.users.filter(u => u.id !== socket.userId);
          
          socket.to(socket.roomId).emit('user_left', {
            userId: socket.userId,
            username: socket.username,
            timestamp: new Date()
          });
        }
      }
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
};

export const getChatRooms = () => chatRooms;
export const setChatRooms = (rooms) => { chatRooms = rooms; };