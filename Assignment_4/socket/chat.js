const jwt = require('jsonwebtoken');

function setupChat(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication required.'));
    }
    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch (err) {
      next(new Error('Invalid or expired token.'));
    }
  });

  io.on('connection', (socket) => {
    const username = socket.user.username;

    socket.join('general');
    console.log('[CHAT] ' + username + ' connected (' + socket.id + ')');
    io.to('general').emit('system message', username + ' joined the chat');

    socket.on('chat message', (text) => {
      if (typeof text !== 'string' || text.trim().length === 0) {
        return; 
      }
      const message = {
        username: username,
        text: text.trim().slice(0, 500), 
        time: new Date().toLocaleTimeString()
      };
      console.log('[CHAT] ' + message.username + ': ' + message.text);
      io.to('general').emit('chat message', message);
    });

    socket.on('disconnect', () => {
      console.log('[CHAT] ' + username + ' disconnected (' + socket.id + ')');
      io.to('general').emit('system message', username + ' left the chat');
    });
  });
}

module.exports = setupChat;
