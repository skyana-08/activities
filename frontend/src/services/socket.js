import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect() {
    this.socket = io(SOCKET_URL, {
      transports: ['websocket'],
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket.id);
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinRoom(roomId, userId, username) {
    if (this.socket) {
      this.socket.emit('join_room', { roomId, userId, username });
    }
  }

  sendMessage(roomId, userId, username, content) {
    if (this.socket) {
      this.socket.emit('send_message', { roomId, userId, username, content });
    }
  }

  leaveRoom(roomId, userId, username) {
    if (this.socket) {
      this.socket.emit('leave_room', { roomId, userId, username });
    }
  }

  typing(roomId, userId, username) {
    if (this.socket) {
      this.socket.emit('typing', { roomId, userId, username });
    }
  }

  stopTyping(roomId, userId) {
    if (this.socket) {
      this.socket.emit('stop_typing', { roomId, userId });
    }
  }

  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }
}

export default new SocketService();