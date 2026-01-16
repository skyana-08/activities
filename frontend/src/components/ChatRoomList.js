import React, { useState, useEffect } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemText,
  Button,
  TextField,
  Typography,
  Paper,
  IconButton,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { chatAPI } from '../services/api';

const ChatRoomList = ({ onSelectRoom, currentUser }) => {
  const [rooms, setRooms] = useState([]);
  const [newRoomName, setNewRoomName] = useState('');

  const fetchRooms = async () => {
    try {
      const response = await chatAPI.getRooms();
      setRooms(response.data.rooms);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  useEffect(() => {
    fetchRooms();
    const interval = setInterval(fetchRooms, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateRoom = async () => {
    if (!newRoomName.trim() || !currentUser) return;

    try {
      const response = await chatAPI.createRoom(newRoomName, currentUser.username);
      setNewRoomName('');
      fetchRooms();
      onSelectRoom(response.data);
    } catch (error) {
      console.error('Error creating room:', error);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6">Chat Rooms</Typography>
        <IconButton onClick={fetchRooms}>
          ↻
        </IconButton>
      </Box>

      <Box mb={2}>
        <TextField
          fullWidth
          size="small"
          label="New Room Name"
          value={newRoomName}
          onChange={(e) => setNewRoomName(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleCreateRoom()}
          disabled={!currentUser}
        />
        <Button
          fullWidth
          variant="contained"
          onClick={handleCreateRoom}
          disabled={!currentUser}
          sx={{ mt: 1 }}
        >
          + Create Room
        </Button>
      </Box>

      <List sx={{ maxHeight: 'calc(100vh - 200px)', overflow: 'auto' }}>
        {rooms.map((room) => (
          <ListItem
            key={room.id}
            button
            onClick={() => onSelectRoom(room)}
            sx={{
              mb: 1,
              borderRadius: 1,
              '&:hover': { backgroundColor: 'action.hover' },
            }}
          >
            <ListItemText
              primary={room.name}
              secondary={`👥 ${room.userCount} users • Created by ${room.createdBy}`}
            />
          </ListItem>
        ))}
        {rooms.length === 0 && (
          <Typography color="text.secondary" align="center" sx={{ mt: 2 }}>
            No rooms available. Create one!
          </Typography>
        )}
      </List>
    </Paper>
  );
};

export default ChatRoomList;