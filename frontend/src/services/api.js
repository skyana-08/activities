import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/chat';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const chatAPI = {
  // Room operations
  getRooms: () => api.get('/rooms'),
  createRoom: (name, createdBy) => api.post('/rooms', { name, createdBy }),
  joinRoom: (roomId, userId, username) => 
    api.post(`/rooms/${roomId}/join`, { userId, username }),
  leaveRoom: (roomId, userId) => 
    api.post(`/rooms/${roomId}/leave`, { userId }),
  getMessages: (roomId) => api.get(`/rooms/${roomId}/messages`),
  
  // User authentication
  login: (username) => api.post('/auth/login', { username }),
};