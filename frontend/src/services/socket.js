import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
let socket;

export const initiateSocketConnection = (userId) => {
  socket = io(SOCKET_URL);
  
  if (socket && userId) {
    socket.emit('setup', { _id: userId });
  }
  
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;
export default socket;
