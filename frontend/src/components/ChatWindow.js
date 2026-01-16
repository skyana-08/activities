import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  Avatar,
  IconButton,
  Tooltip,
} from '@mui/material';
import { format } from 'date-fns';
import socketService from '../services/socket';

const ChatWindow = ({ room, currentUser, onLeaveRoom }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [users, setUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!room || !currentUser) return;

    socketService.joinRoom(room.id, currentUser.userId, currentUser.username);

    socketService.on('receive_message', handleNewMessage);
    socketService.on('room_info', handleRoomInfo);
    socketService.on('user_joined', handleUserJoined);
    socketService.on('user_left', handleUserLeft);
    socketService.on('user_typing', handleUserTyping);
    socketService.on('user_stop_typing', handleUserStopTyping);

    return () => {
      socketService.off('receive_message', handleNewMessage);
      socketService.off('room_info', handleRoomInfo);
      socketService.off('user_joined', handleUserJoined);
      socketService.off('user_left', handleUserLeft);
      socketService.off('user_typing', handleUserTyping);
      socketService.off('user_stop_typing', handleUserStopTyping);
    };
  }, [room?.id, currentUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleNewMessage = (message) => {
    setMessages((prev) => [...prev, message]);
  };

  const handleRoomInfo = (data) => {
    setUsers(data.users);
    setMessages(data.messageHistory || []);
  };

  const handleUserJoined = (user) => {
    setUsers((prev) => [...prev, user]);
    const systemMessage = {
      id: Date.now(),
      sender: { username: 'System' },
      content: `${user.username} joined the room`,
      timestamp: new Date(),
      isSystem: true,
    };
    setMessages((prev) => [...prev, systemMessage]);
  };

  const handleUserLeft = (user) => {
    setUsers((prev) => prev.filter((u) => u.id !== user.userId));
    const systemMessage = {
      id: Date.now(),
      sender: { username: 'System' },
      content: `${user.username} left the room`,
      timestamp: new Date(),
      isSystem: true,
    };
    setMessages((prev) => [...prev, systemMessage]);
  };

  const handleUserTyping = ({ userId, username }) => {
    setTypingUsers((prev) => ({
      ...prev,
      [userId]: username,
    }));
  };

  const handleUserStopTyping = ({ userId }) => {
    setTypingUsers((prev) => {
      const newTyping = { ...prev };
      delete newTyping[userId];
      return newTyping;
    });
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !currentUser || !room) return;

    socketService.sendMessage(
      room.id,
      currentUser.userId,
      currentUser.username,
      newMessage.trim()
    );

    setNewMessage('');
    socketService.stopTyping(room.id, currentUser.userId);
  };

  const handleTyping = () => {
    if (!currentUser || !room) return;

    socketService.typing(room.id, currentUser.userId, currentUser.username);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socketService.stopTyping(room.id, currentUser.userId);
    }, 3000);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLeaveRoom = () => {
    if (room && currentUser) {
      socketService.leaveRoom(room.id, currentUser.userId, currentUser.username);
    }
    onLeaveRoom();
  };

  const typingUsersList = Object.values(typingUsers);
  const isTyping = typingUsersList.length > 0;

  return (
    <Paper elevation={3} sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          p: 2,
          borderBottom: 1,
          borderColor: 'divider',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          bgcolor: 'primary.main',
          color: 'white',
        }}
      >
        <Box>
          <Typography variant="h6">{room?.name}</Typography>
          <Typography variant="caption">
            {users.length} user{users.length !== 1 ? 's' : ''} online
            {isTyping && ` • ${typingUsersList.join(', ')} typing...`}
          </Typography>
        </Box>
        <Tooltip title="Leave Room">
          <IconButton onClick={handleLeaveRoom} sx={{ color: 'white' }}>
            ← Leave
          </IconButton>
        </Tooltip>
      </Box>

      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          p: 2,
          bgcolor: 'background.default',
        }}
      >
        <List>
          {messages.map((message) => (
            <ListItem
              key={message.id}
              sx={{
                alignItems: 'flex-start',
                bgcolor: message.isSystem
                  ? 'action.hover'
                  : message.sender.id === currentUser?.userId
                  ? 'primary.light'
                  : 'background.paper',
                borderRadius: 2,
                mb: 1,
                p: 2,
              }}
            >
              <Avatar sx={{ mr: 2, bgcolor: message.isSystem ? 'grey.500' : 'primary.main' }}>
                {message.sender.username?.charAt(0).toUpperCase()}
              </Avatar>
              <ListItemText
                primary={
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="subtitle1" fontWeight="bold">
                      {message.sender.username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {format(new Date(message.timestamp), 'HH:mm')}
                    </Typography>
                  </Box>
                }
                secondary={
                  <Typography
                    variant="body1"
                    sx={{
                      mt: 1,
                      color: message.isSystem ? 'text.secondary' : 'text.primary',
                    }}
                  >
                    {message.content}
                  </Typography>
                }
              />
            </ListItem>
          ))}
          <div ref={messagesEndRef} />
        </List>
      </Box>

      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Box display="flex" gap={1}>
          <TextField
            fullWidth
            multiline
            maxRows={3}
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value);
              handleTyping();
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            disabled={!currentUser}
          />
          <Button
            variant="contained"
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || !currentUser}
            sx={{ minWidth: '100px' }}
          >
            Send
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default ChatWindow;