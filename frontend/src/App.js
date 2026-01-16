import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Grid,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
} from '@mui/material';
import socketService from './services/socket';
import ChatRoomList from './components/ChatRoomList';
import ChatWindow from './components/ChatWindow';
import UserLogin from './components/UserLogin';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('chatUser');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }

    socketService.connect();

    return () => {
      socketService.disconnect();
    };
  }, []);

  const handleLogin = (userData) => {
    setCurrentUser(userData);
  };

  const handleLogout = () => {
    if (selectedRoom && currentUser) {
      socketService.leaveRoom(selectedRoom.id, currentUser.userId, currentUser.username);
    }
    localStorage.removeItem('chatUser');
    setCurrentUser(null);
    setSelectedRoom(null);
  };

  const handleSelectRoom = (room) => {
    setSelectedRoom(room);
  };

  const handleLeaveRoom = () => {
    setSelectedRoom(null);
  };

  if (!currentUser) {
    return <UserLogin onLogin={handleLogin} />;
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            ChatRoom App
          </Typography>
          <Box display="flex" alignItems="center" gap={1}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
              {currentUser.username?.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="body1">{currentUser.username}</Typography>
            <IconButton color="inherit" onClick={handleLogout} title="Logout">
              ← Logout
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4} lg={3}>
            <ChatRoomList
              onSelectRoom={handleSelectRoom}
              currentUser={currentUser}
            />
          </Grid>

          <Grid item xs={12} md={8} lg={9}>
            {selectedRoom ? (
              <ChatWindow
                room={selectedRoom}
                currentUser={currentUser}
                onLeaveRoom={handleLeaveRoom}
              />
            ) : (
              <Box
                sx={{
                  height: '80vh',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  bgcolor: 'background.paper',
                  borderRadius: 2,
                  p: 4,
                }}
              >
                <Typography variant="h5" color="text.secondary" gutterBottom>
                  Welcome, {currentUser.username}!
                </Typography>
                <Typography color="text.secondary">
                  Select a chat room from the list to start messaging
                </Typography>
              </Box>
            )}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

export default App;