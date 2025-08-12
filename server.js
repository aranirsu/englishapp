// server.js
// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

let waitingSocket = null;

io.on('connection', (socket) => {
  console.log('🔌 User connected:', socket.id);

  socket.on('join-room', () => {
    if (waitingSocket) {
      socket.partner = waitingSocket;
      waitingSocket.partner = socket;

      waitingSocket.emit('ready');
      socket.emit('offer');

      waitingSocket = null;
    } else {
      waitingSocket = socket;
    }
  });

  socket.on('offer', (offer) => {
    if (socket.partner) socket.partner.emit('offer', offer);
  });

  socket.on('answer', (answer) => {
    if (socket.partner) socket.partner.emit('answer', answer);
  });

  socket.on('ice-candidate', (candidate) => {
    if (socket.partner) socket.partner.emit('ice-candidate', candidate);
  });

  socket.on('disconnect', () => {
    if (waitingSocket === socket) waitingSocket = null;
    if (socket.partner) {
      socket.partner.partner = null;
      socket.partner.emit('disconnect');
    }
  });
});

server.listen(3000, () => {
  console.log('🚀 Server running on http://localhost:3000');
});
