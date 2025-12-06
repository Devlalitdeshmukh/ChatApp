import io from 'socket.io-client';

let socket;

export const initSocket = (token) => {
  if (!socket) {
    socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5005', {
      transports: ['websocket'],
      auth: {
        token
      }
    });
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