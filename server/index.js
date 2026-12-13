import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import { auth, protect, verify } from './auth.js';
import boards from './boards.js';
import { Board } from './models.js';

const { MONGODB_URI, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGODB_URI || !JWT_SECRET) throw new Error('Set MONGODB_URI and JWT_SECRET (see .env.example).');

const app = express();
const server = createServer(app);
const io = new Server(server);

app.set('trust proxy', 1);
app.use(helmet());
app.use(express.json({ limit: '20kb' }));
app.use((req, res, next) => { req.body ??= {}; next(); });
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', auth);
app.use('/api/boards', protect, boards(io));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
app.use(express.static(dist));
app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: dist }));

app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ error: 'That email is already registered.' });
  if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ error: 'Invalid input.' });
  if (err.status < 500) return res.status(err.status).json({ error: 'Bad request.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Try again.' });
});

io.use((socket, next) => {
  try { socket.userId = verify(socket.handshake.auth.token); next(); }
  catch { next(new Error('unauthorized')); }
});
io.on('connection', (socket) => {
  socket.join(`user:${socket.userId}`);
  socket.on('board:join', async (id) => {
    if (!mongoose.isValidObjectId(id)) return;
    if (await Board.exists({ _id: id, 'members.user': socket.userId })) socket.join(`board:${id}`);
  });
  socket.on('board:leave', (id) => socket.leave(`board:${id}`));
});

await mongoose.connect(MONGODB_URI);
server.listen(PORT, () => console.log(`CollabBoard on http://localhost:${PORT}`));
