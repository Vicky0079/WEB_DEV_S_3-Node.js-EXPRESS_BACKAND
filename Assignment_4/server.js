require('dotenv').config({ quiet: true }); 

const http = require('http');
const path = require('path');
const express = require('express');
const { Server } = require('socket.io');

const { connectDB } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes');
const setupChat = require('./socket/chat');

const required = ['PORT', 'JWT_SECRET', 'MONGO_URI', 'DB_NAME'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error('Missing values in .env: ' + missing.join(', '));
  console.error('Copy .env.example to .env and fill in the values.');
  process.exit(1);
}

const app = express();
const server = http.createServer(app); 
const io = new Server(server);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); 

app.get('/', (req, res) => {
  res.json({ message: 'Secure Connect Platform API is running. Open /chat.html for the chat.' });
});
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON in request body.' });
  }
  console.error('Unexpected error:', err.message);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

setupChat(io);

async function startServer() {
  try {
    await connectDB();
    server.listen(process.env.PORT, () => {
      console.log('Server running at http://localhost:' + process.env.PORT);
    });
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  }
}

startServer();
